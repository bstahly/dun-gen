UI.buttonOrder = ['empty','wall','archway','door','locked-door','trapped-door','secret-door','portcullis','arrow','trap','special1','special2']

function UI (game, playState) {
    this.game = game;
    this.playState = playState; // reference so we can call parent's methods
    this.activeTileType = 'empty';

    // register in-phaser modal engine
    this.modal = new gameModal(game);

    /////// config modal //////////
    this.modal.createModal({
        type:"config",
        includeBackground: false,
        modalCloseOnInput: true,
        itemsArr: [
            {
                type: "image",
                content: "modalBG",
                offsetY: -20,
                contentScale: 1
            },
            {
                type: "image",
                content: "clear",
                contentScale: 0.5,
                offsetY: -80
            },
            {
                type: "image",
                content: "star",
                offsetY: 80,
                offsetX: -100,
                contentScale: 0.6
            },
            {
                type: "image",
                content: "star",
                offsetY: 50,
                offsetX: 0,
                contentScale: 0.6
            },
            {
                type: "image",
                content: "star",
                offsetY: 80,
                offsetX: 100,
                contentScale: 0.6
            },
            {
                type : "text",
                content: "X",
                fontSize: 52,
                color: "0x000000",
                offsetY: -130,
                offsetX: 240,
                callback: function(){
                    console.log(this);
                    this.modal.hideModal("config");
                }
            },
            {
                type: "text",
                content: "Simple Text with Modal background, \n nothing fancy here...",
                fontFamily: "Luckiest Guy",
                fontSize: 20,
                color: "0xffffff",
                offsetX:0,
                offsetY:0,
                stroke: "0x000000",
                strokeThickness: 1
            }
        ]
    });
}

UI.prototype = {
    // constructor
    constructor: UI,

    // create UI elements and return them as a phaser group
    createUI:function ()  {
        var group = this.game.add.group();
        var buttonSize = 32;
        var spacer = 32;

        var palette = this.createPalette(buttonSize);
        palette.y = spacer;
        group.add(palette);

        var saveIcon = this.game.add.sprite(palette.width + spacer, spacer, 'disk');
        saveIcon.width = buttonSize;
        saveIcon.height = buttonSize;
        saveIcon.inputEnabled = true;
        saveIcon.input.useHandCursor = true;
        saveIcon.events.onInputDown.add(this.onSaveClick, this);
        group.add(saveIcon);

        var button = this.game.add.button(palette.width+saveIcon.width+spacer, spacer, 'arrow', this.onChangeGridClick, this);
        button.width = buttonSize;
        button.height = buttonSize;
        group.add(button);

        /*var configButton = this.game.add.button(palette.width+saveIcon.width * 2, 0, 'gear', this.onConfigClick, this);
        configButton.width = buttonSize;
        configButton.height = buttonSize;
        group.add(configButton);*/

        return group;
    },

    createDungeonMap:function (dungeon, tileSize)  {
        // add a group to hold dungeon map sprites
        var map = this.game.add.group();
        var halfTile = tileSize/2;

        var canvas = this.game.make.bitmapData(dungeon.colCount*tileSize, dungeon.rowCount*tileSize);
        canvas.rect(0, 0, canvas.width, canvas.height, '#fff');
        canvas.rect(1, 1, canvas.width - 2, canvas.height - 2, '#3f5c67');
        map.add(canvas.addToWorld(0,0));

        map.tileSprites = [];
        for (var row=0; row<dungeon.rowCount; row++) {
            map.tileSprites[row] = [];
            for (var col = 0; col<dungeon.colCount; col++) {
                var cell = dungeon.cells[row][col];
                var tile = this.game.add.sprite(col*tileSize + halfTile, row*tileSize + halfTile, 'sprites', cell.spriteName);

                tile.anchor.setTo(0.5, 0.5);
                //tile.frame = cell.spriteIndex;
                tile.angle = cell.rot;

                map.tileSprites[row][col] = tile;
                map.add(tile);
            }
        }

        return map;
    },

    createPalette:function(buttonSize) {
        var tileSprites = this.game.cache.getFrameData('sprites').getFrames();
        var group = this.game.add.group();
        var border = 2;
        var padding = 5;

        var bmpData = this.game.make.bitmapData(UI.buttonOrder.length * (buttonSize + padding + border), buttonSize + border * 2);
        group.add(bmpData.addToWorld());

        for(var i=0; i<UI.buttonOrder.length; i++){
            var spriteName = UI.buttonOrder[i];
            var xOffset = i * (buttonSize + padding + border);
            bmpData.rect(xOffset, 0, buttonSize + border * 2, buttonSize + border * 2,"#000000");
            var button = this.game.add.button(xOffset + border, border, 'sprites', this.onTileTypeClick, this, spriteName,spriteName,spriteName,spriteName, group);
            button.spriteName = spriteName;
            button.height = buttonSize;
            button.width = buttonSize;
        }

        return group;
    },

    // Button event handlers
    onTileTypeClick:function(button){
        this.activeTileType = button.spriteName;
    },

    onSaveClick:function(button){
        this.playState.save();
    },

    onChangeGridClick:function(button) {
        // increment the gridStyle enum
        var nextStyle = this.playState.map.gridStyle + 1;
        if(nextStyle > 3)
            nextStyle = 0;

        this.playState.setGrid(nextStyle);
    },

    onConfigClick:function(button){
        //this.modal.showModal("config");
        this.dialog.dialog( "open" );
    }
}