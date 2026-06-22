const { BrowserWindow, screen } = require("electron");
const path = require("path");

let studioWindow;
let hudWindow;

function createWindows() {

  studioWindow = new BrowserWindow({
    width: 1600,
    height: 950,
    webPreferences: {
      preload: path.join(__dirname, "preload.js")
    }
  });

  // hudWindow = new BrowserWindow({
  //  width: 420,
  //  height: 320,
     
  //  title: "Cyberdeck HUD",

  //  transparent: true,
  //  frame: false,
  //  alwaysOnTop: true,
  //  hasShadow: false,
  //  resizable: false,

  //  focusable: false,

  //  webPreferences: {
  //    preload: path.join(__dirname, "preload.js")
  //  }
  //});

  studioWindow.loadFile(
    path.join(__dirname, "../studio/index.html")
  );

  studioWindow.on("closed", () => {

  if (hudWindow && !hudWindow.isDestroyed()) {
    hudWindow.close();
  }

  studioWindow = null;
});

  //hudWindow.loadFile(
  //  path.join(__dirname, "../hud/index.html")
  //);
  //hudWindow.setIgnoreMouseEvents(false);
  
//hudWindow.webContents.openDevTools({ mode: "detach" });
}

function createHudWindow() {

  if (hudWindow && !hudWindow.isDestroyed()) {
    return hudWindow;
  }

  const primaryDisplay = screen.getPrimaryDisplay();
  const { width } = primaryDisplay.workAreaSize;

  hudWindow = new BrowserWindow({
    width: 420,
    height: 320,

    x: width - 440,
    y: 40,

    title: "Cyberdeck HUD",

    transparent: true,
    frame: false,
    alwaysOnTop: true,
    hasShadow: false,
    resizable: false,

    webPreferences: {
      preload: path.join(__dirname, "preload.js")
    }
  });

  hudWindow.loadFile(
    path.join(__dirname, "../hud/index.html")
  );

  hudWindow.setIgnoreMouseEvents(false);

  hudWindow.on("closed", () => {
    hudWindow = null;
  });

  return hudWindow;
}

module.exports = {
  createWindows,
  createHudWindow,
  getStudioWindow: () => studioWindow,
  getHudWindow: () => hudWindow
};