using UnityEngine;

static class HoloceiveSampleContent
{
    public static Transform Add(PrimitiveType type, Transform parent, Color color)
    {
        var part = GameObject.CreatePrimitive(type).transform;
        part.SetParent(parent, false);
        var shader = Resources.Load<Shader>("HoloceiveSampleContent");
        if (shader != null) part.GetComponent<Renderer>().material = new Material(shader) { color = color };
        return part;
    }
}
