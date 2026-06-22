const Store = require("electron-store").default;

const store = new Store({
    name: "profiles",
    defaults: {
        activeProfileId: null,
        profiles: []
    }
});

function loadProfiles() {

    return {
        activeProfileId:
            store.get("activeProfileId"),

        profiles:
            store.get("profiles")
    };
}

function saveProfile(data) {

    store.set("activeProfileId",
        data.activeProfileId
    );

    store.set("profiles",
        data.profiles
    );

    return loadProfiles();
}

module.exports = {
    loadProfiles,
    saveProfile
};