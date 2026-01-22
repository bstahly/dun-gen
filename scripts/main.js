var MapEditor = MapEditor || {};
MapEditor.game = new Phaser.Game(500,500,Phaser.AUTO, 'gameContainer');
MapEditor.game.state.add('Boot', MapEditor.Boot);
MapEditor.game.state.add('MainMenu' , MapEditor.MainMenu);
MapEditor.game.state.add('Preload', MapEditor.Preload);
MapEditor.game.state.add('Play', MapEditor.Play);
MapEditor.game.state.start('Boot');

function getDungeonConfig(){
    return {
        //map_style : $('#sel_mapStyle').val(),
        dungeon_layout : $('#sel_dungeon_layout').val(),
        //dungeon_size : $('#sel_dungeon_size').val(),
        dungeon_size : 'medium',
        add_stairs : $('#sel_add_stairs').val(),
        room_layout : $('#sel_room_layout').val(),
        room_size : $('#sel_room_size').val(),
        doors : $('#sel_door_set').val(),
        corridor_layout : $('#sel_corridor_layout').val(),
        remove_deadends : $('#sel_remove_deadends').val()
    };
}