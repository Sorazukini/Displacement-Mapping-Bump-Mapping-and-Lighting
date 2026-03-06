#version 330 compatibility

uniform float uA, uP;
uniform float uLightX, uLightY, uLightZ;


// out variables to be interpolated in the rasterizer and sent to each fragment shader:

out  vec2  vST;	  // (s,t) texture coordinates
out  vec3  vN;	  // normal vector
out  vec3  vL;	  // vector from point to light
out  vec3  vE;	  // vector from point to eye
out	 vec3  vMC;

// where the light is:

const float two_pi = 2.0 * 3.14159265;

void
main( )
{
	vMC = gl_Vertex.xyz;
	vec4 vert = gl_Vertex;
	vert.z = uA * (1.0 - vert.y) * sin(two_pi * vert.x / uP);

	float dzdx = uA * (1.0 - vert.y) * (two_pi / uP) * cos(two_pi * vert.x / uP);
	float dzdy = -uA * sin(two_pi * vert.x / uP);

	vec3 Tx = vec3(1.0, 0.0, dzdx);
	vec3 Ty = vec3(0.0, 1.0, dzdy);

	vST = gl_MultiTexCoord0.st;

	vec4 ECposition = gl_ModelViewMatrix * vert;

	vN = normalize( gl_NormalMatrix * cross(Tx, Ty));  // normal vector
	
	vec3 LightPosition = vec3(uLightX, uLightY, uLightZ);
	vec4 LightPositionEye = gl_ModelViewMatrix * vec4(LightPosition, 1.0);
	
	vL = LightPositionEye.xyz - ECposition.xyz;	    // vector from the point
							// to the light position
	vE = -ECposition.xyz;       // vector from the point
							// to the eye position
	gl_Position = gl_ModelViewProjectionMatrix * vert;
}
