const { SerialPort } = require("serialport");

let port = null;

async function connect() {

    if (port?.isOpen) {
        return true;
    }

    const ports = await SerialPort.list();

    //console.log(ports);

    const esp32 = ports.find(
    p => p.vendorId === "303A" &&
         p.productId === "1001"
);

if (!esp32) {
    throw new Error("ESP32 not found.");
}

    port = new SerialPort({
        path: esp32.path,
        baudRate: 115200
    });

    port.on("open", () => {
        console.log("Connected to ESP32 on COM6");
    });

    port.on("data", data => {

        const line = data.toString().trim();

        //console.log("ESP32 >", line);

        if (line.startsWith("LAYER:")) {

            const layer = Number(line.split(":")[1]);
            //console.log("Sending layer:update →", layer);

            require("./windowManager")
                .getStudioWindow()
                
                .webContents.send(
                    "layer:update",
                    layer
                );
        }
    });

    port.on("error", err => {
        console.error("Serial error:", err.message);
    });

    return true;
}
async function flashProfile(profile) {

    if (!port?.isOpen) {
        throw new Error("Serial not connected");
    }

    for (let l = 0; l < 4; l++) {

        for (let r = 0; r < 4; r++) {

            for (let c = 0; c < 4; c++) {

                const obj = profile.matrix[l][r][c];

                let mod = 0;

                if (obj.mod.ctrl) mod |= 1;
                if (obj.mod.shift) mod |= 2;
                if (obj.mod.alt) mod |= 4;
                if (obj.mod.meta) mod |= 8;

                port.write(
                    `SET:${l}:${r}:${c}:${mod}:${obj.val}\n`
                );

                await delay(30);
            }
        }
    }

    for (let i = 0; i < 4; i++) {

        port.write(
            `DIR:${i}:${profile.thumbs[i].code}\n`
        );

        await delay(30);
    }

    port.write("COMMIT\n");
}
function delay(ms) {

    return new Promise(resolve =>
        setTimeout(resolve, ms)
    );
}
module.exports = {
    connect,
    flashProfile
};