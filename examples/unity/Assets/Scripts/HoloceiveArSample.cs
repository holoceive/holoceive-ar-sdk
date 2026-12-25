using Holoceive.Sdk;
using UnityEngine;

public sealed class HoloceiveArSample : MonoBehaviour
{
    public HoloceiveARFoundationCamera feed;
    public HoloceiveTargetTransform content;
    HoloceiveAR ar;
    Config cfg;
    [System.Serializable] sealed class Config { public string key, imageTargetId, objectId, collectionId; }

    void Awake()
    {
        if (!Application.isEditor) return;
        enabled = false;
        Debug.LogWarning("The Holoceive SDK runs on a phone, not in the Editor: build for Android or iOS and start the app there.");
    }

    void Start()
    {
        // #region quickstart
        cfg = JsonUtility.FromJson<Config>(Resources.Load<TextAsset>("HoloceiveConfig").text);
        ar = HoloceiveAR.Initialize(cfg.key);
        ar.Found += u => Debug.Log("found " + u.TargetId); ar.Lost += u => Debug.Log("lost " + u.TargetId);
        ar.Error += e => Debug.LogWarning(e.Code + ": " + e.Message);
        feed.Ar = ar;
        content.targetId = !string.IsNullOrEmpty(cfg.imageTargetId) ? cfg.imageTargetId : cfg.objectId;
        content.Bind(ar); if (string.IsNullOrEmpty(content.targetId)) ar.Found += u => content.targetId = u.TargetId;
        if (!string.IsNullOrEmpty(cfg.imageTargetId)) ar.StartImageTracking(HoloceiveImageTarget.Registered(cfg.imageTargetId));
        if (!string.IsNullOrEmpty(cfg.objectId)) ar.StartObjectTracking(cfg.objectId);
        if (!string.IsNullOrEmpty(cfg.collectionId)) ar.StartObjectTracking(HoloceiveCollection.Id(cfg.collectionId));
        // #endregion
    }

    string Hint => cfg != null && string.IsNullOrEmpty(content.targetId + cfg.collectionId)
        ? "Nothing to track yet: run holoceive init --target <id> or --object <id> in this project, then build again." : null;

    void OnGUI()
    {
        if (Hint == null) return;
        var style = new GUIStyle(GUI.skin.label) { fontSize = Screen.height / 40, wordWrap = true };
        GUI.Label(new Rect(Screen.width * 0.05f, Screen.height * 0.05f, Screen.width * 0.9f, Screen.height * 0.2f), Hint, style);
    }

    void OnDestroy() => ar?.Dispose();
}
