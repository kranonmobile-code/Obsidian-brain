// Patches three's shader chunks once, so that every MeshStandardMaterial in the film (also the ones that are
// changed with onBeforeCompile) gets: ambient light from our own sky, dark street canyons, soft sun shadows,
// a contre-jour rim, and the clay switch. One shared block of uniforms, filled per frame in index.js.
import * as THREE from 'three';
import { GOBO } from './glsl.js';

export const LK = 17; // vec4 count
export const lk = new Float32Array(LK * 4);
/* 0 sun direction (world), w clay
   1 rim colour, w rim self-occlusion skip (shadow map depth)
   2 x canyon darkening, y half board width, z half board depth, w roof height of the canyons
   3 x reflection strength, y soft radius in shadow map uv, z number of extra taps switch, w tap rotation
   4..12 ambient spherical harmonics
   13 shadow map footprint: left, width, bottom, height in the plane of the light
   14 x strength of the window pattern (room)
   15 lamp: the glowing emblem on ENTER, on the desk the page of the monitor: position and squared reach   16 its colour */

const C = THREE.ShaderChunk;
const sub = (chunk, from, to) => {
  if (!C[chunk].includes(from)) throw new Error(`look: three.js chunk ${chunk} changed`);
  C[chunk] = C[chunk].replace(from, to);
};

if (!THREE.ShaderLib.physical.uniforms.uLk) {
  THREE.ShaderLib.physical.uniforms.uLk = { value: lk }; // typed array: clones keep the reference

  sub('lights_pars_begin', 'uniform bool receiveShadow;', /* glsl */ `
#ifdef STANDARD
uniform vec4 uLk[${LK}];
vec3 lkAmbient(vec3 n){
  return max(uLk[4].rgb + uLk[5].rgb * n.y + uLk[6].rgb * n.z + uLk[7].rgb * n.x + uLk[8].rgb * (n.x * n.y) + uLk[9].rgb * (n.y * n.z) + uLk[10].rgb * (n.x * n.z) + uLk[11].rgb * (n.z * n.z) + uLk[12].rgb * (n.x * n.x - n.y * n.y), vec3(0.));
}
#endif
uniform bool receiveShadow;`);

  C.shadowmap_pars_fragment += /* glsl */ `
#if defined(STANDARD) && defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
${GOBO}
float lkTap(sampler2DShadow m, vec3 q){ return texture(m, q); }
float lkShadow(sampler2DShadow m, float bias, vec4 c, float dz){
  vec3 q = c.xyz / c.w; q.z += bias - dz;
  float w = goboAt(uLk[13].xz + q.xy * uLk[13].yw, uLk[14].x);
  if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1. || q.z > 1.) return w;
  if (uLk[3].z < .5) return w * lkTap(m, q);
  // preview quality: a few rotated taps instead of the jittered sun of the sub-frames
  float a = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2831853 + uLk[3].w;
  vec2 r = vec2(cos(a), sin(a)) * uLk[3].y, p = vec2(-r.y, r.x);
  return w * (lkTap(m, q) + lkTap(m, q + vec3(r * .55, 0.)) + lkTap(m, q - vec3(r, 0.)) + lkTap(m, q + vec3(p, 0.)) + lkTap(m, q - vec3(p * .7, 0.))) * .2;
}
#endif
`;

  // material overrides for the blockout view
  sub('lights_physical_fragment', 'PhysicalMaterial material;', /* glsl */ `
#ifdef STANDARD
  if (uLk[0].w > .5) { diffuseColor.rgb = vec3(.36); metalnessFactor = 0.; roughnessFactor = .92; totalEmissiveRadiance = vec3(dot(totalEmissiveRadiance, vec3(.2126, .7152, .0722)) * .4); }
#endif
PhysicalMaterial material;`);

  sub('lights_fragment_begin',
    'getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;', /* glsl */ `
#ifdef STANDARD
    lkShadow( directionalShadowMap[ i ], directionalLightShadow.shadowBias, vDirectionalShadowCoord[ i ], 0. ) : 1.0;
#else
    getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
#endif
`);

  sub('lights_fragment_begin', '#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )', /* glsl */ `
#ifdef STANDARD
  vec3 lkN = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
  vec3 lkV = ( vec4( geometryViewDir, 0. ) * viewMatrix ).xyz;
  vec3 lkP = ( ( vec4( geometryPosition, 1. ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
  // how much sky a point between the towers still sees
  vec2 lkB = smoothstep( vec2( 6. ), vec2( -2. ), abs( lkP.xz ) - uLk[2].yz );
  float lkSky = 1. - uLk[2].x * lkB.x * lkB.y * ( 1. - smoothstep( -2., uLk[2].w, lkP.y ) );
  // rough dark things stay dark in front light
  reflectedLight.directSpecular *= mix( 1., .3, smoothstep( .3, .7, material.roughness ) * ( 1. - metalnessFactor ) );
  // the emblem on ENTER lights whatever hangs over it, the page lights the desk
  if ( uLk[16].r > .001 ) {
    vec3 lkL = uLk[15].xyz - lkP; float lkD = dot( lkL, lkL );
    IncidentLight lamp; lamp.visible = true; lamp.direction = normalize( ( viewMatrix * vec4( lkL, 0. ) ).xyz ); lamp.color = uLk[16].rgb / ( 1. + lkD / uLk[15].w );
    RE_Direct( lamp, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
  }
  // the sun wraps round silhouettes that stand in front of it
  float lkTo = max( - dot( lkV, uLk[0].xyz ), 0. );
  if ( lkTo > .02 ) {
    float g = 1. - saturate( dot( lkN, lkV ) ); g *= g * g;
    float r = g * lkTo * lkTo * smoothstep( -.4, .45, dot( lkN, uLk[0].xyz ) );
    #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
      if ( r > .004 ) r *= lkShadow( directionalShadowMap[ 0 ], directionalLightShadows[ 0 ].shadowBias, vDirectionalShadowCoord[ 0 ], uLk[1].w );
    #endif
    reflectedLight.directSpecular += uLk[1].rgb * r * mix( vec3( 1. ), diffuseColor.rgb, metalnessFactor * .7 );
  }
#endif

#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )`);

  sub('lights_fragment_maps', 'irradiance += getIBLIrradiance( geometryNormal );', /* glsl */ `
#ifdef STANDARD
  irradiance += lkAmbient( lkN ) * lkSky;
#else
  irradiance += getIBLIrradiance( geometryNormal );
#endif`);
  sub('lights_fragment_maps', 'radiance += iblRadiance;', /* glsl */ `
#ifdef STANDARD
  // reflections of the open sky do not reach the bottom of the canyons
  iblRadiance *= uLk[3].x * mix( 1., lkSky, .8 * ( 1. - saturate( reflect( - lkV, lkN ).y * 1.5 ) ) );
#endif
radiance += iblRadiance;`);
}

export function setAmbient(shA, shB, k, scale) {
  for (let i = 0; i < 9; i++) for (let c = 0; c < 3; c++) lk[(4 + i) * 4 + c] = (shA[i][c] * (1 - k) + shB[i][c] * k) * scale;
}
