import * as THREE from './vendor/three/three.module.js';

// Three's finite-source attenuation is exactly zero outside distance, when
// light color is zero, or outside a spotlight's cone. Reject those fragments
// before texture/shadow/BRDF work; infinite sources retain their exact path.
const chunk=THREE.ShaderChunk.lights_fragment_begin;
const spotMarker='#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )';
const spotStart=chunk.indexOf(spotMarker);
const spotEnd=spotStart<0?-1:chunk.indexOf('\n#endif',spotStart)+7;
const originalSpot=spotStart>=0&&spotEnd>spotStart?chunk.slice(spotStart,spotEnd):'';
const spotBodyOld=`\t\tgetSpotLightInfo( spotLight, geometryPosition, directLight );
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
\t\tRE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );`;
const spotBodyNew=`\t\tif ( spotLight.color != vec3( 0.0 ) ) {
\t\t\tvec3 courseSpotDelta = spotLight.position - geometryPosition;
\t\t\tif ( spotLight.distance <= 0.0 || dot( courseSpotDelta, courseSpotDelta ) < spotLight.distance * spotLight.distance ) {
\t\t\t\tgetSpotLightInfo( spotLight, geometryPosition, directLight );
\t\t\t\tif ( directLight.visible ) {
\t\t\t\t\t#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
\t\t\t\t\t#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
\t\t\t\t\t#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
\t\t\t\t\t#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
\t\t\t\t\t#else
\t\t\t\t\t#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
\t\t\t\t\t#endif
\t\t\t\t\t#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
\t\t\t\t\t\tspotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
\t\t\t\t\t\tinSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
\t\t\t\t\t\tif ( inSpotLightMap ) {
\t\t\t\t\t\t\tspotColor = textureLod( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy, 0.0 );
\t\t\t\t\t\t\tdirectLight.color *= spotColor.rgb;
\t\t\t\t\t\t}
\t\t\t\t\t#endif
\t\t\t\t\t#undef SPOT_LIGHT_MAP_INDEX
\t\t\t\t\t#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
\t\t\t\t\tif ( receiveShadow ) {
\t\t\t\t\t\tspotLightShadow = spotLightShadows[ i ];
\t\t\t\t\t\tdirectLight.color *= getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] );
\t\t\t\t\t}
\t\t\t\t\t#endif
\t\t\t\t\tRE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
\t\t\t\t}
\t\t\t}
\t\t}`;

const pointBodyOld=`\t\tgetPointLightInfo( pointLight, geometryPosition, directLight );
\t\t#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
\t\tpointLightShadow = pointLightShadows[ i ];
\t\tdirectLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
\t\t#endif
\t\tRE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );`;
const pointBodyNew=`\t\tif ( pointLight.color != vec3( 0.0 ) ) {
\t\t\tvec3 coursePointDelta = pointLight.position - geometryPosition;
\t\t\tif ( pointLight.distance <= 0.0 || dot( coursePointDelta, coursePointDelta ) < pointLight.distance * pointLight.distance ) {
\t\t\t\tgetPointLightInfo( pointLight, geometryPosition, directLight );
\t\t\t\tif ( directLight.visible ) {
\t\t\t\t\t#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
\t\t\t\t\tif ( receiveShadow ) {
\t\t\t\t\t\tpointLightShadow = pointLightShadows[ i ];
\t\t\t\t\t\tdirectLight.color *= getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar );
\t\t\t\t\t}
\t\t\t\t\t#endif
\t\t\t\t\tRE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
\t\t\t\t}
\t\t\t}
\t\t}`;

const supported=originalSpot.includes(spotBodyOld)&&chunk.includes(pointBodyOld);
const boundedSpot=supported?originalSpot.replace(spotBodyOld,spotBodyNew):originalSpot;
const boundedChunk=supported?chunk.replace(originalSpot,boundedSpot).replace(pointBodyOld,pointBodyNew):chunk;

export function boundCourseSpotlights(shader){
 if(!supported)return;
 const marker='#include <lights_fragment_begin>';
 if(shader.fragmentShader.includes(marker))shader.fragmentShader=shader.fragmentShader.replace(marker,boundedChunk);
 else shader.fragmentShader=shader.fragmentShader.replace(originalSpot,boundedSpot).replace(pointBodyOld,pointBodyNew);
}
