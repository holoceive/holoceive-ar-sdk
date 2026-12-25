Shader "Holoceive/Sample Content"
{
    Properties { _Color ("Color", Color) = (1, 1, 1, 1) }
    SubShader
    {
        Tags { "RenderType" = "Opaque" "Queue" = "Geometry" }
        Pass
        {
            CGPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #include "UnityCG.cginc"

            fixed4 _Color;

            struct v2f { float4 position : SV_POSITION; fixed3 color : COLOR0; };

            v2f vert(appdata_base v)
            {
                v2f o;
                o.position = UnityObjectToClipPos(v.vertex);
                float3 n = UnityObjectToWorldNormal(v.normal);
                o.color = _Color.rgb * (0.7 + 0.3 * dot(n, normalize(float3(0.35, 0.85, -0.4))));
                return o;
            }

            fixed4 frag(v2f i) : SV_Target { return fixed4(i.color, 1); }
            ENDCG
        }
    }
}
