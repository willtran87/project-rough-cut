import * as THREE from './vendor/three/three.module.js';

// Replaces Three.js's un-branched SpotLight map + ternary PCF shadow evaluation
// in lights_fragment_begin with explicit `if ( directLight.visible )` dynamic
// branches. When a pixel is outside a spotlight's cone/range or the lamp's
// intensity is 0 (95%+ of screen pixels for the 9 course spotlights), D3D11/GLSL
// skips the spotLightMap texture fetch, 4-tap PCF shadow compare, and BRDF math
// with zero mathematical change to lit pixels.
const OPTIMIZED_LIGHTS_FRAGMENT_BEGIN = THREE.ShaderChunk.lights_fragment_begin
 .replace(
  `getPointLightInfo( pointLight, geometryPosition, directLight );
\t\t#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
\t\tpointLightShadow = pointLightShadows[ i ];
\t\tdirectLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
\t\t#endif
\t\tRE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );`,
  `getPointLightInfo( pointLight, geometryPosition, directLight );
\t\tif ( directLight.visible ) {
\t\t\t#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
\t\t\tif ( receiveShadow ) {
\t\t\t\tpointLightShadow = pointLightShadows[ i ];
\t\t\t\tdirectLight.color *= getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar );
\t\t\t}
\t\t\t#endif
\t\t\tRE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
\t\t}`
 )
 .replace(
  `getSpotLightInfo( spotLight, geometryPosition, directLight );
\t\t#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
\t\t#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
\t\t#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
\t\t#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
\t\t#else
\t\t#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
\t\t#endif
\t\t#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
\t\t\tspotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
\t\t\tinSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
\t\t\tspotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
\t\t\tdirectLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
\t\t#endif
\t\t#undef SPOT_LIGHT_MAP_INDEX
\t\t#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
\t\tspotLightShadow = spotLightShadows[ i ];
\t\tdirectLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
\t\t#endif
\t\tRE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );`,
  `getSpotLightInfo( spotLight, geometryPosition, directLight );
\t\tif ( directLight.visible ) {
\t\t\t#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
\t\t\t#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
\t\t\t#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
\t\t\t#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
\t\t\t#else
\t\t\t#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
\t\t\t#endif
\t\t\t#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
\t\t\t\tspotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
\t\t\t\tinSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
\t\t\t\tif ( inSpotLightMap ) {
\t\t\t\t\tspotColor = textureLod( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy, 0.0 );
\t\t\t\t\tdirectLight.color *= spotColor.rgb;
\t\t\t\t}
\t\t\t#endif
\t\t\t#undef SPOT_LIGHT_MAP_INDEX
\t\t\t#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
\t\t\tif ( receiveShadow ) {
\t\t\t\tspotLightShadow = spotLightShadows[ i ];
\t\t\t\tdirectLight.color *= getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] );
\t\t\t}
\t\t\t#endif
\t\t\tRE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
\t\t}`
 );

export function optimizeShaderLightLoops(shader){
 shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_begin>',OPTIMIZED_LIGHTS_FRAGMENT_BEGIN);
}

export function attachLightLoopOptimization(material,keySuffix='lc1'){
 const prior=material.onBeforeCompile;
 const baseKey=material.customProgramCacheKey?material.customProgramCacheKey.bind(material):()=>material.type;
 material.onBeforeCompile=shader=>{
  if(prior)prior(shader);
  optimizeShaderLightLoops(shader);
 };
 material.customProgramCacheKey=()=>baseKey()+'-'+keySuffix;
 return material;
}
