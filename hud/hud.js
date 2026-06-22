const root = document.getElementById("hud");

function label(key) {

    if (!key) return "";

    return key.val || key.label || "";
}



function render(payload) {
    
    //console.log("HUD payload:", payload);

    const { profile, layer } = payload;

    if (!profile || !profile.matrix) return;

    const keys = profile.matrix[layer];

    root.innerHTML = "";

    const grid = document.createElement("div");

    grid.className = "hud-grid";    

    keys.forEach(row => {

        row.forEach(key => {

            const cell = document.createElement("div");

            cell.className = "hud-key";

            const text = label(key);

            if (text.length > 5) {
                cell.style.fontSize = "9px";
            }

            cell.textContent = text;

            grid.appendChild(cell);
    });
});



    root.appendChild(grid);

   
}

window.api.onHudUpdate(render);