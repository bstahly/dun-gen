// Preloader state. This where the loading screen and stuff would go... if I had one.
// Load all the assets into the cache, and onLoadComplete, run this.loadComplete
// and head to the next state.
var MapEditor = MapEditor || {};
MapEditor.Preload = function (){};
MapEditor.Preload.prototype = {
    preload: function () {
        this.game.stage.backgroundColor = '#000000';

        var style = { font: "24px Arial", fill: "white", align: "center" };
        this.add.text(this.game.world.centerX, this.game.world.centerY, "Preloading...", style);

        //this.load.spritesheet('sprites', 'assets/sprites.png',16,16);
        this.load.atlasJSONHash('sprites', 'assets/sprites.png', 'assets/sprites.json');

        // load textures created by hardcoded patterns
        this.game.create.texture('solid', ptrn_solid, 2);
        this.game.create.texture('empty', ptrn_empty, 2);
        this.game.create.texture('arrow', ptrn_arrow, 2);
        this.game.create.texture('plus', ptrn_plus, 3);
        this.game.create.texture('minus', ptrn_minus, 3);
        this.game.create.texture('disk', ptrn_disk, 4);
        this.game.create.texture('openDoor', ptrn_openDoor, 2);
        this.game.create.texture('closedDoor', ptrn_closedDoor, 2);
        this.load.image("gear",'assets/gear.png');

        // temp
        this.load.image("clear", 'assets/stageclear.png');
        this.load.image("star", 'assets/star.png');
        this.load.image("modalBG",'assets/modalBg.png');

        this.load.onLoadComplete.add(this.loadComplete, this)
    },
    loadComplete: function() {
        this.game.state.start('Play');
    }
};