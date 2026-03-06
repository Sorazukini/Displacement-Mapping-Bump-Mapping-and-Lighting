#version 330 compatibility

// lighting uniform variables -- these can be set once and left alone:
uniform float uA, uP;
uniform float uLightX, uLightY, uLightZ; 
uniform float   uKa, uKd, uKs;	 // coefficients of each type of lighting -- make sum to 1.0
uniform vec3    uColor;		 // object color
uniform vec3    uSpecularColor;	 // light color
uniform float   uShininess;	 // specular exponent

uniform float uNoiseAmp;
uniform float uNoiseFreq;
uniform sampler3D Noise3;

// square-equation uniform variables -- these should be set every time Display( ) is called:

// in variables from the vertex shader and interpolated in the rasterizer:

in  vec3  vN;		   // normal vector
in  vec3  vL;		   // vector from point to light
in  vec3  vE;		   // vector from point to eye
in  vec2  vST;		   // (s,t) texture coordinates
in	vec3  vMC;


// lighting uniform variables -- these can be set once and left alone:

// square-equation uniform variables -- these should be set every time Display( ) is called:

// in variables from the vertex shader and interpolated in the rasterizer:

vec3
PerturbNormal2( float angx, float angy, vec3 n )
{
        float cx = cos( angx );
        float sx = sin( angx );
        float cy = cos( angy );
        float sy = sin( angy );

        // rotate about x:
        float yp =  n.y*cx - n.z*sx;    // y'
        n.z      =  n.y*sx + n.z*cx;    // z'
        n.y      =  yp;
        // n.x      =  n.x;

        // rotate about y:
        float xp =  n.x*cy + n.z*sy;    // x'
        n.z      = -n.x*sy + n.z*cy;    // z'
        n.x      =  xp;
        // n.y      =  n.y;

        return normalize( n );
}

void
main( )
{

	// apply the per-fragmewnt lighting to myColor:

	// Test if uColor uniform is working
    //gl_FragColor = vec4( uColor, 1.0 );
    //return;

	vec4 nvx = texture3D( Noise3, uNoiseFreq*vMC );
	float angx = nvx.r + nvx.g + nvx.b + nvx.a  -  2.;	// -1. to +1.
	angx *= uNoiseAmp;

    vec4 nvy = texture3D( Noise3, uNoiseFreq*vec3(vMC.xy,vMC.z+0.5) );
	float angy = nvy.r + nvy.g + nvy.b + nvy.a  -  2.;	// -1. to +1.
	angy *= uNoiseAmp;

	vec3 n = PerturbNormal2( angx, angy, vN );
	n = normalize(  gl_NormalMatrix * n  );

	//vec3 myColor = vec3( 1.0, 0.5, 0.0 ); COMMENTED OUT WORKING
	vec3 uColor = vec3( 1.0, 0.5, 0.0 );
	vec3 Normal = n;
	vec3 Light  = normalize(vL);
	vec3 Eye    = normalize(vE);

	vec3 ambient = uKa * uColor;

	float dd = max(dot(Normal, Light), 0.);
	vec3 diffuse = uKd * dd * uColor;

	float ss = 0.;
	if( dot(Normal,Light) > 0. )	      // only do specular if the light can see the point
	{
		vec3 ref = normalize(  reflect( -Light, Normal )  );
		ss = pow( max( dot(Eye,ref),0. ), uShininess );
	}
	vec3 specular = uKs * ss * uSpecularColor.rgb;

	gl_FragColor = vec4( ambient + diffuse + specular,  1. );
}
