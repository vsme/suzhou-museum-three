/** Natural-material art direction for the museum-only reconstruction. */
export const MuseumVisual = {
 palette:{wall:'#f4f3f0',granite:'#45464a',roof:'#5d5d5d',roofTile:'#696966',paving:'#aaa9a4',stone:'#70716e',pebble:'#686961',gravel:'#c4bca5',glass:'#9aafb5',frame:'#42474b',wood:'#806c51',water:'#365247',soil:'#70674e',bamboo:'#74864b',trunk:'#635a4c',leaves:['#415e2c','#4f7135','#58783b','#627e46','#355729'],background:'#d7e3eb',ground:'#c6cbc9'},
 materials:{wallRoughness:.83,stoneRoughness:.67,roofRoughness:.64,glassRoughness:.12,glassMetalness:.18,glassOpacity:.69,waterRoughness:.24,waterReflectivity:.30,grain:.08},
 lighting:{sunColor:'#fff5e7',sunIntensity:3.0,sunPosition:[-60,100,68] as [number,number,number],skyColor:'#e8f1ff',groundColor:'#969b8b',skyIntensity:.35,environmentIntensity:.85,exposure:1.0,shadowMapSize:4096,shadowBias:-.00008,shadowNormalBias:.06,shadowIntensity:.95},
 camera:{fov:36,minDistance:7,maxDistance:270,maxPolarAngle:Math.PI*.485,damping:.075,transition:2.2},
 render:{pixelRatio:1.6,reflectionSize:1024,reflectionInterval:2,aoIntensity:.27,aoRadius:1.6},
} as const;
