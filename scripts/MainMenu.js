// The state that states itself after the Preloader. The formidable MainMenu.
// There is nothing here now. Just click to Play, rendered via text
var MapEditor = MapEditor || {};
MapEditor.MainMenu = function(){};
MapEditor.MainMenu.prototype = {
    preload: function() {
    },
    create: function() {
        var style = { font: "24px Arial", fill: "white", align: "center" };
        this.add.text(game.world.centerX, game.world.centerY, "MainMenu\nPlay", style);
        // Click to go to the next state (Play)
        this.game.input.onDown.add(this.startGame, this);
    },
    update: function() {
    },
    startGame: function() {
        this.game.state.start('Play');
    }
};