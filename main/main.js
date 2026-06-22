const { app, ipcMain } = require("electron");

const {
    createWindows,
    createHudWindow,
    getHudWindow,
    getStudioWindow
} = require("./windowManager");

const profileService = require("./profileService");
const serialService = require("./serialService");

app.whenReady().then(() => {

  createWindows();
  // Profile IPC

  ipcMain.handle(
    "profiles:load",
    () => profileService.loadProfiles()
  );

  ipcMain.handle(
    "profiles:save",
    (_, profile) => profileService.saveProfile(profile)
  );

 ipcMain.handle("window:focus", () => {

    const studio = require("./windowManager")
        .getStudioWindow();

    if (!studio) return;

    if (studio.isMinimized()) {
        studio.restore();
    }

    studio.show();

    studio.focus();

    studio.webContents.focus();
});

ipcMain.handle("hud:toggle", () => {

    let hud = getHudWindow();

    if (!hud) {

        hud = createHudWindow();

        setTimeout(() => {
            getStudioWindow()
                ?.webContents
                .send("hud:request-refresh");
        }, 300);

        return;
    }

    if (hud.isVisible()) {
        hud.hide();
    } else {
        hud.show();

        getStudioWindow()
            ?.webContents
            .send("hud:request-refresh");
    }
});



  // Serial IPC

  ipcMain.handle(
    "serial:connect",
    () => serialService.connect()
  );
  ipcMain.handle(
    "serial:flash",
    (_, profile) =>
        serialService.flashProfile(profile)
);


ipcMain.handle("hud:opacity", (_, opacity) => {

    console.log("HUD opacity:", opacity);

    const hud = getHudWindow();

    console.log("HUD exists:", !!hud);

    if (!hud) return;

    hud.setOpacity(opacity);
});
ipcMain.handle("hud:update", (_, payload) => {

    console.log("HUD update payload:", payload);

    const hud = getHudWindow();

    console.log("HUD exists:", !!hud);

    if (!hud) return;

    hud.webContents.send("hud:update", payload);

    console.log("HUD event sent");
});

});

app.on("window-all-closed", () => {
  app.quit();
});