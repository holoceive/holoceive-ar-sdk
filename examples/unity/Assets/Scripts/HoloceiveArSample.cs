using Holoceive.Sdk;
using UnityEngine;

public sealed class HoloceiveArSample : MonoBehaviour
{
    public HoloceiveARFoundationCamera feed;
    public HoloceiveTargetTransform content;
    HoloceiveAR ar;
    [System.Serializable] sealed class Config { public string key, imageTargetId, objectId, collectionId; }

    void Start()
    {
        // #region quickstart
        var cfg = JsonUtility.FromJson<Config>(Resources.Load<TextAsset>("HoloceiveConfig").text);
        ar = HoloceiveAR.Initialize(cfg.key);
        ar.Found += u => Debug.Log("found " + u.TargetId); ar.Lost += u => Debug.Log("lost " + u.TargetId);
        ar.Error += e => Debug.LogWarning(e.Code + ": " + e.Message);
        feed.Ar = ar;
        content.targetId = !string.IsNullOrEmpty(cfg.imageTargetId) ? cfg.imageTargetId : cfg.objectId;
        content.Bind(ar);
        if (!string.IsNullOrEmpty(cfg.imageTargetId)) ar.StartImageTracking(HoloceiveImageTarget.Registered(cfg.imageTargetId));
        if (!string.IsNullOrEmpty(cfg.objectId)) ar.StartObjectTracking(cfg.objectId);
        if (!string.IsNullOrEmpty(cfg.collectionId)) ar.StartObjectTracking(HoloceiveCollection.Id(cfg.collectionId));
        // #endregion
    }

    void OnDestroy() => ar?.Dispose();
}
