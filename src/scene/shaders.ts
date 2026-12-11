import * as THREE from 'three';

/**
 * Photorealistic 8K/4K Three.js Earth Surface Shader:
 * - True 3D vertex terrain displacement from 4K elevation heightmap
 * - Analytical Sobel micro-normal relief blended with normal map for razor-sharp mountain ridges
 * - Real-time projected cloud shadows cast onto continents & oceans below
 * - Physically-inspired dual-lobe specular ocean optics strictly masked by 4K water mask
 * - Smooth twilight Rayleigh/amber terminator transitioning into 8K NASA Black Marble night city lights
 * - Crisp ISS-grade Fresnel atmospheric limb scattering
 */
export function createEarthMaterial(
  textures: {
    day: THREE.Texture;
    night: THREE.Texture;
    bump: THREE.Texture;
    normal: THREE.Texture;
    specular: THREE.Texture;
    clouds: THREE.Texture;
  },
  sunDirection: THREE.Vector3
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uDayTexture: { value: textures.day },
      uNightTexture: { value: textures.night },
      uBumpTexture: { value: textures.bump },
      uNormalTexture: { value: textures.normal },
      uSpecularTexture: { value: textures.specular },
      uCloudTexture: { value: textures.clouds },
      uSunDir: { value: sunDirection.clone().normalize() },
      uCloudOffset: { value: 0.0 },
      uCloudShadowStrength: { value: 0.34 },
      uNightIntensity: { value: 1.5 },
      uCityShimmer: { value: 0.14 },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      uniform sampler2D uBumpTexture;

      varying vec2 vUv;
      varying vec3 vNormalWorld;
      varying vec3 vPositionWorld;
      varying vec3 vTangentWorld;
      varying vec3 vBitangentWorld;
      varying float vElev;

      void main() {
        vUv = uv;

        // Subtle true 3D vertex elevation displacement along major mountain ranges (Himalayas, Andes, Rockies)
        float elev = texture2D(uBumpTexture, uv).r;
        vElev = elev;
        vec3 displacedPos = position + normal * (elev * 0.015);

        vec4 worldPos = modelMatrix * vec4(displacedPos, 1.0);
        vPositionWorld = worldPos.xyz;
        vNormalWorld = normalize(mat3(modelMatrix) * normal);

        // Analytic sphere tangent along increasing longitude for tangent-space normal relief
        vec3 up = vec3(0.0, 1.0, 0.0);
        vec3 tangent = normalize(cross(up, vNormalWorld));
        if (length(tangent) < 0.001) tangent = vec3(1.0, 0.0, 0.0);
        vTangentWorld = tangent;
        vBitangentWorld = normalize(cross(vNormalWorld, tangent));

        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uDayTexture;
      uniform sampler2D uNightTexture;
      uniform sampler2D uBumpTexture;
      uniform sampler2D uNormalTexture;
      uniform sampler2D uSpecularTexture;
      uniform sampler2D uCloudTexture;
      uniform vec3 uSunDir;
      uniform float uCloudOffset;
      uniform float uCloudShadowStrength;
      uniform float uNightIntensity;
      uniform float uCityShimmer;
      uniform float uTime;

      varying vec2 vUv;
      varying vec3 vNormalWorld;
      varying vec3 vPositionWorld;
      varying vec3 vTangentWorld;
      varying vec3 vBitangentWorld;
      varying float vElev;

      void main() {
        vec3 N = normalize(vNormalWorld);
        vec3 T = normalize(vTangentWorld);
        vec3 B = normalize(vBitangentWorld);
        mat3 TBN = mat3(T, B, N);

        vec3 V = normalize(cameraPosition - vPositionWorld);
        vec3 L = normalize(uSunDir);

        // Water mask (4K): 1.0 = ocean, 0.0 = land
        float waterMask = texture2D(uSpecularTexture, vUv).r;
        float landMask = 1.0 - smoothstep(0.15, 0.85, waterMask);

        // Crisp 4-tap finite-difference relief normal from 4K elevation bump map
        vec2 texel = vec2(1.0 / 4096.0, 1.0 / 2048.0);
        float hL = texture2D(uBumpTexture, vUv - vec2(texel.x, 0.0)).r;
        float hR = texture2D(uBumpTexture, vUv + vec2(texel.x, 0.0)).r;
        float hD = texture2D(uBumpTexture, vUv - vec2(0.0, texel.y)).r;
        float hU = texture2D(uBumpTexture, vUv + vec2(0.0, texel.y)).r;

        float bumpStrength = 3.8 * landMask;
        vec3 bumpN = normalize(vec3((hL - hR) * bumpStrength, (hD - hU) * bumpStrength, 1.0));

        // Blend with baked planetary normal map for broad continental relief
        vec3 bakedN = texture2D(uNormalTexture, vUv).xyz * 2.0 - 1.0;
        bakedN.xy *= 0.65 * landMask;
        vec3 combinedLocalN = normalize(vec3(bumpN.xy + bakedN.xy * 0.55, 1.0));
        vec3 perturbedN = normalize(TBN * combinedLocalN);

        float ndotlRaw = dot(N, L);
        float ndotl = dot(perturbedN, L);

        // Cinema-grade twilight transition
        float dayFactor = smoothstep(-0.16, 0.22, ndotlRaw);
        float diffuse = max(ndotl, 0.0);

        // Sample 8K satellite day imagery with natural cinema contrast
        vec3 dayAlbedo = texture2D(uDayTexture, vUv).rgb;
        // Enrich ocean depth slightly & preserve crisp continental color fidelity
        vec3 deepOceanTint = dayAlbedo * vec3(0.76, 0.88, 1.06);
        vec3 crispLand = pow(dayAlbedo, vec3(1.04)) * 1.14;
        vec3 baseAlbedo = mix(crispLand, deepOceanTint, waterMask * 0.55);

        // Real-time cloud shadow projection onto the planet surface
        float sunT = dot(L, T);
        float sunB = dot(L, B);
        vec2 cloudShadowUv = vec2(fract(vUv.x - uCloudOffset + sunT * 0.0026), clamp(vUv.y + sunB * 0.0026, 0.001, 0.999));
        float cloudCover = smoothstep(0.18, 0.85, texture2D(uCloudTexture, cloudShadowUv).r);
        float cloudShadow = 1.0 - cloudCover * uCloudShadowStrength * smoothstep(-0.05, 0.35, ndotlRaw);

        // Physically-inspired dual-lobe ocean specular reflection (tight sun glint + broad satin sheen)
        vec3 H = normalize(L + V);
        float ndoth = max(dot(perturbedN, H), 0.0);
        float glintTight = pow(ndoth, 110.0) * 0.88;
        float glintBroad = pow(ndoth, 22.0) * 0.24;
        float fresnelWater = pow(1.0 - max(dot(N, V), 0.0), 4.0) * 0.22;
        float sunVis = smoothstep(-0.02, 0.22, ndotlRaw);
        vec3 oceanSpec = vec3(0.88, 0.95, 1.0) * (glintTight + glintBroad + fresnelWater) * waterMask * sunVis * cloudShadow;

        // Subtle mountain ambient occlusion & sunlit rim
        float microAO = mix(0.92, 1.08, smoothstep(0.0, 0.55, vElev));
        vec3 litDay = baseAlbedo * microAO * (diffuse * 1.18 * cloudShadow + 0.075) + oceanSpec;

        // Atmospheric sunset/sunrise scattering band along terminator
        float terminatorBand = exp(-pow((ndotlRaw + 0.02) * 7.2, 2.0));
        vec3 twilightWarmth = vec3(1.0, 0.38, 0.14) * terminatorBand * 0.24 * cloudShadow;

        // Night hemisphere: deep ISS cosmic shadow + crisp 8K golden NASA Black Marble city lights
        vec3 nightMap = texture2D(uNightTexture, vUv).rgb;
        float nightLum = max(nightMap.r, max(nightMap.g, nightMap.b));
        vec3 cityColor = pow(nightMap, vec3(1.08)) * vec3(1.25, 0.9, 0.56);
        float nightMask = smoothstep(0.12, -0.22, ndotlRaw);

        vec3 nightBase = baseAlbedo * vec3(0.022, 0.038, 0.082);
        float shimmer = 0.94 + 0.06 * sin(uTime * 1.5 + vUv.x * 42.0);
        vec3 cityLights = cityColor * (nightMask * uNightIntensity + uCityShimmer * smoothstep(0.18, 0.7, nightLum)) * shimmer;

        vec3 finalColor = mix(nightBase, litDay, dayFactor) + twilightWarmth + cityLights;

        // Crisp ISS Rayleigh Fresnel atmospheric scatter along the horizon limb
        float viewGrazing = 1.0 - max(dot(N, V), 0.0);
        float fresnel = pow(viewGrazing, 3.8);
        float sunRim = smoothstep(-0.38, 0.55, ndotlRaw);
        vec3 rayleighDay = vec3(0.26, 0.66, 1.0);
        vec3 rayleighNight = vec3(0.05, 0.16, 0.44);
        vec3 atmoTint = mix(rayleighNight, rayleighDay, sunRim);
        finalColor += atmoTint * fresnel * (0.34 + 0.54 * sunRim);

        gl_FragColor = vec4(finalColor, 1.0);
      }
    `,
  });
}

/**
 * Photorealistic 8K Volumetric Cloud Layer Shader:
 * - Uses 8K NASA cloud luminance as wispy alpha
 * - Analytical directional cloud-top bump shading so storm systems look billowy & 3D
 * - Natural day/terminator/night lighting so clouds darken authentically over night hemispheres
 */
export function createCloudMaterial(cloudTexture: THREE.Texture, sunDirection: THREE.Vector3): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uCloudTexture: { value: cloudTexture },
      uSunDir: { value: sunDirection.clone().normalize() },
      uOpacity: { value: 0.72 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalWorld;
      varying vec3 vPositionWorld;

      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vPositionWorld = worldPos.xyz;
        vNormalWorld = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uCloudTexture;
      uniform vec3 uSunDir;
      uniform float uOpacity;

      varying vec2 vUv;
      varying vec3 vNormalWorld;
      varying vec3 vPositionWorld;

      void main() {
        vec3 N = normalize(vNormalWorld);
        vec3 L = normalize(uSunDir);
        vec3 V = normalize(cameraPosition - vPositionWorld);

        float raw = texture2D(uCloudTexture, vUv).r;
        float alpha = smoothstep(0.09, 0.88, raw);
        if (alpha < 0.01) discard;

        // Subtle cloud-top self-shadowing relief by sampling slightly toward the Sun
        float rawTowardSun = texture2D(uCloudTexture, vUv + vec2(0.0007, 0.0004)).r;
        float selfRelief = clamp(1.0 + (raw - rawTowardSun) * 1.4, 0.72, 1.18);

        float ndotl = dot(N, L);
        float dayLit = smoothstep(-0.18, 0.28, ndotl);
        float sunsetBand = exp(-pow((ndotl + 0.03) * 6.0, 2.0));

        vec3 dayCloud = vec3(0.95, 0.97, 1.0) * (0.22 + 0.88 * max(ndotl, 0.0)) * selfRelief;
        vec3 sunsetCloud = vec3(1.0, 0.56, 0.32) * sunsetBand * 0.42;
        vec3 nightCloud = vec3(0.03, 0.05, 0.10);

        vec3 col = mix(nightCloud, dayCloud, dayLit) + sunsetCloud;

        // Soft limb boost for realistic atmospheric thickness
        float limb = pow(1.0 - max(dot(N, V), 0.0), 2.5);
        col += vec3(0.24, 0.55, 0.95) * limb * 0.22 * dayLit;

        gl_FragColor = vec4(col, alpha * uOpacity * (0.35 + 0.65 * dayLit));
      }
    `,
    transparent: true,
    depthWrite: false,
  });
}

/**
 * Refined Outer Rayleigh Atmospheric Scattering Halo (tight ISS-grade horizon glow)
 */
export function createAtmosphereMaterial(sunDirection: THREE.Vector3): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uSunDir: { value: sunDirection.clone().normalize() },
      uIntensity: { value: 1.0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormalWorld;
      varying vec3 vPositionWorld;

      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vPositionWorld = worldPos.xyz;
        vNormalWorld = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uSunDir;
      uniform float uIntensity;

      varying vec3 vNormalWorld;
      varying vec3 vPositionWorld;

      void main() {
        vec3 N = normalize(vNormalWorld);
        vec3 V = normalize(cameraPosition - vPositionWorld);
        vec3 L = normalize(uSunDir);

        float rim = clamp(0.62 - dot(-N, V), 0.0, 1.0);
        float glow = pow(rim, 3.8) * 1.65;

        float sunBias = smoothstep(-0.52, 0.68, dot(N, L));
        vec3 dayGlow = vec3(0.26, 0.68, 1.0);
        vec3 nightGlow = vec3(0.04, 0.14, 0.42);
        vec3 color = mix(nightGlow, dayGlow, sunBias);

        float alpha = glow * (0.24 + 0.76 * sunBias) * uIntensity;
        gl_FragColor = vec4(color, alpha);
      }
    `,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });
}

/**
 * Deep-space spectral starfield shader with crisp circular bokeh & organic twinkle
 */
export function createStarfieldMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    },
    vertexShader: /* glsl */ `
      attribute float aSize;
      attribute float aPhase;
      attribute vec3 aColor;

      uniform float uTime;
      uniform float uPixelRatio;

      varying vec3 vColor;
      varying float vTwinkle;

      void main() {
        vColor = aColor;
        vTwinkle = 0.7 + 0.3 * sin(uTime * (0.85 + fract(aPhase) * 1.7) + aPhase * 6.2831);
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uPixelRatio * (180.0 / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vTwinkle;

      void main() {
        float dist = length(gl_PointCoord - vec2(0.5));
        if (dist > 0.5) discard;

        float core = exp(-dist * dist * 26.0);
        float halo = exp(-dist * 4.8) * 0.42;
        float alpha = clamp((core + halo) * vTwinkle, 0.0, 1.0);

        gl_FragColor = vec4(vColor * (1.0 + core * 0.5), alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

/**
 * Procedural deep-space cosmic nebula sky dome (subtle Milky Way dust band)
 */
export function createNebulaMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vDir;
      uniform float uTime;

      float hash(vec3 p) {
        p = fract(p * 0.3183099 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      float noise(vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
              mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
          mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
              mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z
        );
      }

      float fbm(vec3 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = p * 2.05 + vec3(0.15, -0.1, 0.2);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 d = normalize(vDir);
        float band = exp(-pow(dot(d, normalize(vec3(0.35, 0.85, -0.38))) * 3.4, 2.0));
        float n1 = fbm(d * 3.4 + vec3(uTime * 0.004, 0.0, 0.0));
        float n2 = fbm(d * 6.8 - vec3(0.0, uTime * 0.003, 0.0));

        vec3 voidCol = vec3(0.004, 0.009, 0.024);
        vec3 cyanDust = vec3(0.02, 0.085, 0.19) * band * n1;
        vec3 violetDust = vec3(0.055, 0.022, 0.12) * pow(n2, 1.8) * (0.45 + 0.55 * band);
        vec3 col = voidCol + cyanDust * 0.68 + violetDust * 0.52;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
  });
}

/**
 * Animated geodesic plasma arc shader connecting Zhengzhou -> Chengdu -> Hong Kong
 */
export function createArcMaterial(colorA: string, colorB: string, speed = 0.42, offset = 0): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uColorA: { value: new THREE.Color(colorA) },
      uColorB: { value: new THREE.Color(colorB) },
      uSpeed: { value: speed },
      uOffset: { value: offset },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uOpacity;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform float uSpeed;
      uniform float uOffset;

      varying vec2 vUv;

      void main() {
        float t = vUv.x;
        vec3 baseCol = mix(uColorA, uColorB, t);

        float head = fract(uTime * uSpeed + uOffset);
        float dist = t - head;
        if (dist < -0.5) dist += 1.0;
        if (dist > 0.5) dist -= 1.0;

        float pulse = exp(-pow(dist * 11.0, 2.0));
        float trail = smoothstep(-0.3, 0.0, dist) * smoothstep(0.04, 0.0, dist);

        float edgeFade = smoothstep(0.0, 0.08, t) * smoothstep(1.0, 0.92, t);
        float intensity = (0.36 + pulse * 1.4 + trail * 0.6) * edgeFade * uOpacity;

        vec3 finalCol = baseCol * (1.0 + pulse * 0.85) + vec3(0.9, 0.97, 1.0) * pulse * 0.5;
        gl_FragColor = vec4(finalCol, clamp(intensity, 0.0, 1.0));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

/**
 * Generates a soft radial glow sprite texture via offscreen canvas (for Sun corona & beacon glow)
 */
export function createGlowSpriteTexture(innerColor: string, midColor: string, outerColor: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, innerColor);
  grad.addColorStop(0.22, midColor);
  grad.addColorStop(0.55, outerColor);
  grad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}
