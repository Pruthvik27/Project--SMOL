const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {

    loadProfiles: () =>
        ipcRenderer.invoke("profiles:load"),

    saveProfile: (profile) =>
        ipcRenderer.invoke("profiles:save", profile),

    focusWindow: () =>
        ipcRenderer.invoke("window:focus"),

    connectSerial: () =>
        ipcRenderer.invoke("serial:connect"),

    flashProfile: (profile) =>
        ipcRenderer.invoke("serial:flash", profile),

    onLayerChanged: (callback) =>
        ipcRenderer.on("layer:update", (_, layer) =>
            callback(layer)
        ),

   onProfileChanged: (callback) =>
    ipcRenderer.on("profile:update", (_, profile) =>
        callback(profile)
    ),
    onHudUpdate: (callback) =>
    ipcRenderer.on("hud:update", (_, payload) =>
        callback(payload)
    ),

toggleHud: () =>
    ipcRenderer.invoke("hud:toggle"),

setHudOpacity: (opacity) =>
    ipcRenderer.invoke("hud:opacity", opacity),

updateHud: (payload) =>
    ipcRenderer.invoke("hud:update", payload)

});
        