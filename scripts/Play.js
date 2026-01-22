var MapEditor = MapEditor || {};
MapEditor.Play = function() {};
MapEditor.Play.prototype = {
    SAVE_KEY : 'save-map',

    preload: function() {
        this.map = null;
        this.TILE_SIZE = 16;
        this.inputLock = false;

        MapEditor.worldScale = 1;
        this.game.stage.backgroundColor = '#505050';

        // Padding around the dungeon map, allowing space for UI
        this.mapPadding = [100,50,50,50];
        this.ui = new UI(this.game, this);

        this.game.scale.scaleMode = Phaser.ScaleManager.NO_SCALE;
    },

    create: function() {
        var group = this.game.add.group();

        // Create and place the UI controls
        var ui = this.ui.createUI(this);
        //this.game.input.mouse.mouseWheelCallback = this.onMouseWheel;
        ui.position.x = this.mapPadding[3];
        group.add(ui);

        // load or randomly create a dungeon
        var dungeon = new Dungeon();
        var saveJson = localStorage.getItem(this.SAVE_KEY);
        if (saveJson) {
            dungeon.deserialize(saveJson);
        }
        else{
            var dungeonConfig = getDungeonConfig();
            dungeon.generate(dungeonConfig);
        }
        this.generateDungeonMap(dungeon);
        group.add(this.map);
    },

    render: function() {
        // this.game.debug.body(this.player);
        // this.game.debug.body(this.playerShadow);
        // Print some debug info in the corner
        //var ttile = {};
        //this.layer0.getTileXY(this.player.x,this.player.y,ttile);
        //var ttext = ttile.x+", "+ttile.y+" :: "+this.tileSpriteMap[ttile.x][ttile.y];
        //this.game.debug.text(ttext,16,16,"white");
    },

    update: function() {
        // check for mouse clicks on the game area
        if (this.game.input.mousePointer.isDown) {
            var xPos = this.game.input.activePointer.worldX - this.map.position.x;
            var yPos = this.game.input.activePointer.worldY - this.map.position.y;

            var col = Math.floor(xPos / this.TILE_SIZE);
            var row = Math.floor(yPos / this.TILE_SIZE);

            // make sure selected tile exists
            if (col < 0 ||
                col >= this.dungeon.colCount ||
                row < 0 ||
                row >= this.dungeon.rowCount)
                return;

            var clickedCell = this.dungeon.cells[row][col];
            var clickedSprite = this.map.tileSprites[row][col];

            if (!this.inputLock && this.game.input.keyboard.isDown(Phaser.Keyboard.SHIFT)) {
                // shift is down and this is the first press, pick up the current sprite name
                this.ui.activeTileType = clickedCell.spriteName;
            }
            else if(clickedCell.spriteName != this.ui.activeTileType) {
                // different tile is being pressed, change it's sprite
                clickedCell.spriteName = this.ui.activeTileType; // update the dungeon object
                clickedSprite.frameName = this.ui.activeTileType; // update the displayed sprite
            }
            else if(!this.inputLock) {
                // same tile is being pressed and this is the first press, rotate tile 90 degrees
                clickedCell.rot += 90;
                clickedSprite.angle = clickedCell.rot;
            }

            this.inputLock = true;
        }
        else if (this.inputLock && this.game.input.mousePointer.isUp) {
            this.inputLock = false;
        }
    },

    setGrid: function(gridStyle) {
        this.map.gridStyle = gridStyle;
        if(this.map.grid)
            this.map.grid.destroy();
        this.map.grid = drawGrid(this.dungeon.rowCount, this.dungeon.colCount, this.TILE_SIZE, gridStyle);
        this.map.add(this.map.grid);
    },

    generateDungeonMap: function(dungeon){
        this.dungeon = dungeon;

        if(this.map)
            this.map.destroy();

        // Create and place a map of the dungeon object
        this.map = this.ui.createDungeonMap(this.dungeon,this.TILE_SIZE);

        // add a grid overlay to the map group
        this.setGrid(GridStyle.Square);

        // move the map group down to make room for UI.
        this.map.position.x = this.mapPadding[3];
        this.map.position.y = this.mapPadding[0];
        this.map.minX = this.map.position.x;
        this.map.maxX = this.map.position.x + this.map.width;
        this.map.minY = this.map.position.y;
        this.map.maxY = this.map.position.y + this.map.height;

        // resize everything based on the new dungeon size
        // Set game size to the grid's size and turn off scaling. We want a scrollbar
        this.game.scale.setGameSize(this.map.width + this.mapPadding[1] + this.mapPadding[3], this.map.height + this.mapPadding[0] + this.mapPadding[2]);

        $("#btn_generate").prop("disabled",false);
    },

    save:function(){
        localStorage.setItem(this.SAVE_KEY, this.dungeon.serialize());
    }
};