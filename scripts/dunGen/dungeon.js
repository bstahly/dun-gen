// Dungeon object constructor
function Dungeon () {
}

Dungeon.prototype = {
    constructor: Dungeon,

    generate: function(dungeonConfig) {
        // Pull configuration objects based on passed config settings
        this.config = {};
        for (var key in dungeonConfig) {
            if(!Dungeon.configOptions[key])
                continue;

            this.config[key] = Dungeon.configOptions[key][dungeonConfig[key]];
        }

        this.initDungeon();
        this.addRooms();
        this.openRooms();
        //this.labelRooms();
        this.addCorridors();
        if(this.config["add_stairs"] != "No")
            this.addStairs();
        this.cleanDungeon();

        // add an extra column and row for padding
        this.rowCount+=1;
        this.colCount+=1;
        this.cells[this.rowCount] = [];
        for(var col=0; col<this.colCount; col++){
            this.cells[this.rowCount][col] = {type:NOTHING};
        }

        // convert int cells to objects with type and rotation
        for(var row=0; row<this.rowCount; row++){
            for(var col=0; col<this.colCount; col++){
                this.getCellObject(row,col);
            }
        }
    },

    getCellObject:function(row,col){
        var cell = this.cells[row][col],
            spriteName = 'empty', // index of the sprite on the tilesheet
            rot = 0;

        switch (cell.type) {
            case PERIMETER:
            case NOTHING:
                spriteName = 'wall';
                break;
            case ROOM:
            case CORRIDOR:
                spriteName = 'empty';
                break;
            case ARCH:
                spriteName = 'archway';
                break;
            case DOOR:
                spriteName = 'door';
            case PORTC:
                spriteName = 'portcullis';
                break;
            case LOCKED:
                spriteName = 'locked-door';
                break;
            case TRAPPED:
                spriteName = 'trapped-door';
                break;
            case SECRET:
                spriteName = 'secret-door';
                break;
            case STAIR_DN:
            case STAIR_UP:
                spriteName = 'arrow';
                break;
        }

        // if this cell is a door, check cells around and rotate to line it up with nearby walls
        if(cell.type == ARCH || cell.type == DOOR || cell.type == PORTC ||
            cell.type==LOCKED || cell.type == TRAPPED || cell.type == SECRET){
            var cellAbove = this.cells[row+1][col],
                cellBelow = this.cells[row-1][col];
            if(cellAbove && cellBelow && cellAbove.type == PERIMETER && cellBelow.type == PERIMETER){
                rot = 90;
            }
        }

        // rotate stair_dn arrow sprite so it points down
        if(cell.type == STAIR_DN){
            rot = 180;
        }

        cell.spriteName = spriteName;
        cell.rot = rot;
    },

    serialize:function() {
        var obj = {};
        for (var i in Dungeon.serializeFields) {
            var field = Dungeon.serializeFields[i];
            obj[field] = this[field];
        }
        return JSON.stringify(obj);
    },

    deserialize: function(json){
        var obj = JSON.parse(json);
        for (var i in Dungeon.serializeFields) {
            var field = Dungeon.serializeFields[i];
            this[field] = obj[field];
        }
    },

    initDungeon:function() {
        var cellSize = 18;
        var dungeonSize = this.config["dungeon_size"],
            dungeonLayout = this.config["dungeon_layout"];
        this.n_i = Math.floor(dungeonSize.size * dungeonLayout.aspect / cellSize);
        this.n_j = Math.floor(dungeonSize.size / cellSize);
        this.rowCount = this.n_i * 2;
        this.colCount = this.n_j * 2;
        this.cells = [];

        for (var row=0; row <= this.rowCount; row++) {
            this.cells[row] = [];
            for (var col=0; col <= this.colCount; col++){
                this.cells[row][col] = {type:NOTHING};
            }
        }

        if (dungeonLayout.hasOwnProperty('mask'))
            this.applyMask(dungeonLayout.mask);
        else if (dungeonLayout.title == "Saltire")
            this.applySaltireMask();
        else if (dungeonLayout.title == "Hexagon")
            this.applyHexMask();
        else if (dungeonLayout.title == "Round")
            this.applyRoundMask();
    },

    applyMask:function(maskArray) {
        var rowPct = maskArray.length / (this.rowCount + 1),
        colPct = maskArray[0].length / (this.colCount + 1);
        for (var row = 0; row <= this.rowCount; row++) {
            var isMasked = maskArray[Math.floor(row * rowPct)];
            for (var col = 0; col <= this.colCount; col++)
                isMasked[Math.floor(col * colPct)] || (this.cells[row][col].type = BLOCKED);
        }
    },

    applySaltireMask:function() {
        Math.floor(this.rowCount / 2);
        var rows = Math.floor(this.rowCount / 4);
        for (var row = 0; row < rows; row++) {
            var d = rows + row;
            var cols = this.colCount - d;
            for (var col = d; col <= cols; col++) {
                this.cells[row][col].type = BLOCKED;
                this.cells[this.rowCount - row][col].type = BLOCKED;
                this.cells[col][row].type = BLOCKED;
                this.cells[col][this.colCount - row].type = BLOCKED;
            }
        }
    },

    applyHexMask:function() {
        var b = Math.floor(this.rowCount / 2);
        for (var row = 0; row <= this.rowCount; row++) {
            var d = Math.floor(Math.abs(row - b) * 0.57735) + 1,
            e = this.colCount - d;
            for (var col = 0; col <= this.colCount; col++)
                if (col < d || col > e)
                    this.cells[row][col].type = BLOCKED;
        }
    },

    applyRoundMask:function() {
        var b = this.rowCount / 2,
        c = this.colCount / 2;
        for (var row = 0; row <= this.rowCount; row++) {
            var e = Math.pow(row / b - 1, 2);
            for (var col = 0; col <= this.colCount; col++) {
                var f = Math.sqrt(e + Math.pow(col / c - 1, 2));
                if (f > 1)
                    this.cells[row][col].type = BLOCKED
            }
        }
    },

    addRooms:function() {
        var roomLayout = this.config["room_layout"];
        this.n_rooms = 0;
        this.room = [];
        if(roomLayout.title == "Dense")
            this.addDenseRooms();
        else
            this.scatterRooms();
    },

    scatterRooms:function() {
        var roomSizeConfig = this.config["room_size"];

        var roomCount = this.allocateRooms(this.colCount, this.rowCount, roomSizeConfig, this.room_layout);
        for (var i = 0; i < roomCount; i++) {
            this.placeRoom();
        }

        // if room size is "huge" or larger
        if (roomSizeConfig.huge) {
            roomCount = this.allocateRooms(this.colCount, this.rowCount, Dungeon.configOptions.room_size["medium"], this.room_layout);
            for (var i = 0; i < roomCount; i++) {
                var room = {size : "medium"};
                this.placeRoom(room)
            }
        }
    },

    addDenseRooms:function() {
        var hugeRooms = this.config["room_size"].huge;
        for (var i = 0; i < this.n_i; i++) {
            var row = i * 2 + 1;
            for (var j = 0; j < this.n_j; j++) {
                var col = j * 2 + 1;
                if (!(this.cells[row][col].type & ROOM)){
                    if (!((i == 0 || j == 0) && random(2) > 0)) {
                        var room = {
                            i : i,
                            j : j
                        };
                        this.placeRoom(room);

                        if (hugeRooms){
                            if (!(this.cells[row][col].type & ROOM)) {
                                room = {
                                    i : i,
                                    j : j,
                                    size : "medium"
                                };
                                this.placeRoom(room);
                            }
                        }
                    }
                }
            }
        }
    },

    allocateRooms:function(columnCount, rowCount, roomSize, roomLayout) {
        var tileCount = columnCount * rowCount;
        roomSize.size = roomSize.size || 2;
        roomSize.radix = roomSize.radix || 5;

        var roomCount = roomSize.size + roomSize.radix + 1;
        roomCount = roomCount * roomCount;
        roomCount = Math.floor(tileCount / roomCount) * 2;
        if (roomLayout == "sparse")
            roomCount /= 13;
        return roomCount;
    },

    placeRoom:function(room) {
        var complexRooms = this.config["room_layout"].complex;

        // if we have made too many rooms, just return
        if (this.n_rooms == 999)
            return;

        var room = this.createRoom(room);
        var roomRowMin = room.i * 2 + 1;
        var roomColMin = room.j * 2 + 1,
            roomRowMax = (room.i + room.height) * 2 - 1,
            roomColMax = (room.j + room.width) * 2 - 1;
        if (roomRowMin < 1 || roomRowMax > this.rowMax)
            return;
        if (roomColMin < 1 || roomColMax > this.colMax)
            return;
        var result = this.testRoomPosition(roomRowMin, roomColMin, roomRowMax, roomColMax);
        if (result.blocked)
            return;

        if(result.count == 0){
            // The room position doesn't overlap anything else, add it as a ui room
            var roomId = this.n_rooms + 1;
            this.n_rooms = roomId;
        }
        else{
            // The room overlaps an already existing room
            if (complexRooms) {
                var f = roomId[0];
                if (f != room.complex_id)
                    return;
            } else
                return;
        }

        for (var row = roomRowMin; row <= roomRowMax; row++) {
            for (var col = roomColMin; col <= roomColMax; col++) {
                /*if (dungeon.cells[row][col] & ENTRANCE)
                    dungeon.cells[row][col] &= ~ESPACE;
                else if (dungeon.cells[row][col] & PERIMETER)
                    dungeon.cells[row][col] &= ~PERIMETER;
                dungeon.cells[row][col] |= ROOM | roomId << 6*/
                this.cells[row][col].type = ROOM;
            }
        }
        var height = (roomRowMax - roomRowMin + 1) * 10;
        var width = (roomColMax - roomColMin + 1) * 10;
        var roomInfo = {
            id : roomId,
            size : room.size,
            row : roomRowMin,
            col : roomColMin,
            north : roomRowMin,
            south : roomRowMax,
            west : roomColMin,
            east : roomColMax,
            height : height,
            width : width,
            door : {
                north : [],
                south : [],
                west : [],
                east : []
            }
        };
        var room = this.room[roomId];
        if (room)
            if (room.complex)
                room.complex.push(roomInfo);
            else {
                this.room[roomId] = {
                    complex : [room, roomInfo]
                };
            }
        else
            this.room[roomId] = roomInfo;

        // mark perimeter tiles
        for (var row = roomRowMin - 1; row <= roomRowMax + 1; row++) {
            this.cells[row][roomColMin - 1].type = PERIMETER;
            this.cells[row][roomColMax + 1].type = PERIMETER;
        }
        for (var col = roomColMin - 1; col <= roomColMax + 1; col++) {
            this.cells[roomRowMin - 1][col].type = PERIMETER;
            this.cells[roomRowMax + 1][col].type = PERIMETER;
        }
    },

    createRoom:function(room) {
        room = room || {};
        room.size || (room.size = this.room_size);
        var roomConfig = this.config["room_size"];
        var roomSize = roomConfig.size || 2;
        var radix = roomConfig.radix || 5;
        if (!("height" in room))
            if ("i" in room) {
                var i = this.n_i - roomSize - room.i;
                if (i < 0)
                    i = 0;
                i = i < radix ? i : radix;
                room.height = random(i) + roomSize
            } else
                room.height = random(radix) + roomSize;
        if (!("width" in room))
            if ("j" in room) {
                var j = this.n_j - roomSize - room.j;
                if (j < 0)
                    j = 0;
                j = j < radix ? j : radix;
                room.width = random(j) + roomSize
            } else
                room.width = random(radix) + roomSize;
        "i" in room || (room.i = random(this.n_i - room.height));
        "j" in room || (room.j = random(this.n_j - room.width));
        return room;
    },

    testRoomPosition:function(roomRowMin, roomColMin, roomRowMax, roomColMax) {
        var result = {};
        result.count = 0;
        for (var row = roomRowMin; row <= roomRowMax; row++) {
            for (var col = roomColMin; col <= roomColMax; col++) {
                if (this.cells[row][col].type == BLOCKED)
                    return { blocked : 1 };
                if (this.cells[row][col].type == ROOM) {
                    //var h = (dungeon.cells[row][col] & ROOM_ID) >> 6;
                    //result[h] += 1;
                    result.count += 1;
                }
            }
        }
        return result;
    },

    openRooms:function() {
        for (var i = 1; i <= this.n_rooms; i++)
            this.openRoom(this.room[i]);
    },

    openRoom:function(room) {
        var doorSills = this.getDoorSills(room);
        if (!doorSills.length)
            return;
        var openings = this.getRoomOpeningCount(room);

        for (var i = 0; i < openings; i++) {
            var doorSill = doorSills.splice(random(doorSills.length), 1).shift();
            if (!doorSill)
                break;
            this.openDoor(room, doorSill);
        }
    },

    getDoorSills:function(room) {
        var	sills = [];
        if (room.complex)
            for(var i=0; i<room.complex.length;i++){
                var subSills = room.complex[i];
                var doorSills = getDoorSills(subSills);
                if (doorSills.length)
                    sills = sills.concat(doorSills);
            }
        else {
            var yMax = room.north,
            yMin = room.south,
            xMin = room.west,
            xMax = room.east,
            sill;

            if (yMax >= 3) {
                for (var x = xMin; x <= xMax; x += 2) {
                    sill = this.checkSill(this.cells, room, yMax, x, "north");
                    if (sill)
                        sills.push(sill);
                }
            }
            if (yMin <= this.rowCount - 3)
                for (var x = xMin; x <= xMax; x += 2) {
                    sill = this.checkSill(this.cells, room, yMin, x, "south");
                    if (sill)
                        sills.push(sill);
                }
            if (xMin >= 3)
                for (var y = yMax; y <= yMin; y += 2) {
                    sill = this.checkSill(this.cells, room, y, xMin, "west");
                    if (sill)
                        sills.push(sill);
                }
            if (xMax <= this.colCount - 3)
                for (var y = yMax; y <= yMin; y += 2) {
                    sill = this.checkSill(this.cells, room, y, xMax, "east");
                    if(sill)
                        sills.push(sill);
                }
        }
        return sills;
    },

    checkSill:function(cells, room, y, x, direction) {
        var doorY = y + di[direction],
        doorX = x + dj[direction],
        cellType = cells[doorY][doorX].type;
        if (cellType != PERIMETER)
            return false;

        var row = doorY + di[direction];
        var col = doorX + dj[direction];
        var cell = cells[row][col].type;
        if (cell == BLOCKED)
            return false;

        return {
            sill_r : y,
            sill_c : x,
            dir : direction,
            door_r : doorY,
            door_c : doorX,
            out_id : cell
        }
    },

    getRoomOpeningCount:function(room) {
        var halfHeight = (room.south - room.north) / 2 + 1;
        var halfWidth = (room.east - room.west) / 2 + 1;
        var count = Math.floor(Math.sqrt(halfWidth * halfHeight));
        return count + random(count);
    },

    openDoor:function(room, doorSill) {
        var doorConfig = this.config["doors"],
        doorRow = doorSill.door_r,
        doorCol = doorSill.door_c,
        sillR = doorSill.sill_r;
        for (var j = 0; j < 3; j++) {
            var sillRow = sillR + di[doorSill.dir] * j;
            var sillCol = doorSill.sill_c + dj[doorSill.dir] * j;
        }
        var doorType = select_from_table(doorConfig.table);
        var door = {
            row : doorRow,
            col : doorCol
        };
        if (doorType == ARCH) {
            this.cells[doorRow][doorCol].type = ARCH;
            door.key = "arch";
            door.type = "Archway"
        } else if (doorType == DOOR) {
            this.cells[doorRow][doorCol].type = DOOR;
            door.key = "open";
            door.type = "Unlocked Door"
        } else if (doorType == LOCKED) {
            this.cells[doorRow][doorCol].type = LOCKED;
            door.key = "lock";
            door.type = "Locked Door"
        } else if (doorType == TRAPPED) {
            this.cells[doorRow][doorCol].type = TRAPPED;
            door.key = "trap";
            door.type = "Trapped Door"
        } else if (doorType == SECRET) {
            this.cells[doorRow][doorCol].type = SECRET;
            door.key = "secret";
            door.type = "Secret Door"
        } else if (doorType == PORTC) {
            this.cells[doorRow][doorCol].type = PORTC;
            door.key = "portc";
            door.type = "Portcullis"
        }

        if (doorSill)
            door.out_id = doorSill.out_id;
        room.door[doorSill.dir].push(door);
        room.last_door = door;
    },

    labelRooms:function() {
        for (var i = 1; i <= this.n_rooms; i++) {
            var room = this.room[i];
            var roomId = room.id.toString();
            room.label = {
                "row": Math.floor((room.north + room.south) / 2),
                "col" : Math.floor((room.west + room.east - roomId.length) / 2) + 1
            };
        }
    },

    addCorridors:function() {
        for (var i = 1; i < this.n_i; i++) {
            var row = i * 2 + 1;
            for (var j = 1; j < this.n_j; j++) {
                var col = j * 2 + 1;
                if(this.cells[row][col].type != CORRIDOR) {
                    this.tunnel(i, j);
                }
            }
        }
    },

    tunnel:function(i, j, lastDir) {
        var dirs = this.tunnel_dirs(lastDir);
        for(var k=0; k<dirs.length; k++){
            var dir = dirs[k];
            var success = this.open_tunnel(i, j, dir);
            if (success) {
                var nextI = i + di[dir],
                    nextJ = j + dj[dir];
                this.tunnel(nextI, nextJ, dir)
            }
        }
    },

    tunnel_dirs:function(direction) {
        var straightPct = this.config["corridor_layout"].pct;
        var dirs = shuffle(dj_dirs);
        direction && straightPct && random(100) < straightPct && dirs.unshift(direction);
        return dirs;
    },

    open_tunnel:function(i, j, direction) {
        // start of the tunnel, current cells
        var row1 = i * 2 + 1,
        col1 = j * 2 + 1;

        // end of the tunnel
        var row3 = (i + di[direction]) * 2 + 1;
        var col3 = (j + dj[direction]) * 2 + 1;

        // cells between the start and end
        var row2 = (row1 + row3) / 2;
        var col2 = (col1 + col3) / 2;

        // sound the tunnel, return false if undiggable
        if(!this.soundTunnel(row2, col2, row3, col3)) {
            return false;
        }

        // try to dig the tunnel, return false if it fails
        return this.delveTunnel(row1, col1, row3, col3);
    },

    soundTunnel:function(row1, col1, row2, col2) {
        // make sure we're not tunneling off the map
        if (row2 < 0 || row2 > this.rowCount)
            return false;
        if (col2 < 0 || col2 > this.colCount)
            return false;

        // sort rows and column incrementally
        var srtRows = [row1, row2].sort(cmp_int);
        var srtCols = [col1, col2].sort(cmp_int);
        for (var row = srtRows[0]; row <= srtRows[1]; row++)
            for (var col = srtCols[0]; col <= srtCols[1]; col++){
                if(this.cells[row][col].type != NOTHING)
                    return false;
            }

        return true;
    },

    delveTunnel:function(row1, col1, row2, col2) {
        var srtRows = [row1, row2].sort(cmp_int);
        var srtCols = [col1, col2].sort(cmp_int);
        for (var row = srtRows[0]; row <= srtRows[1]; row++) {
            for (var col = srtCols[0]; col <= srtCols[1]; col++) {
                this.cells[row][col].type = CORRIDOR;
            }
        }
        return true;
    },

    addStairs:function() {
        var stairEnds = this.getStairEnds();
        if (!stairEnds.length)
            return;
        var stairCount = this.getStairCount();
        if (stairCount == 0)
            return;
        var stairs = [];
        for (var stair = 0; stair < stairCount; stair++) {
            var stairEnd = stairEnds.splice(random(stairEnds.length), 1).shift();
            if (!stairEnd)
                break;
            var	i = stair < 2 ? stair : random(2);
            if (i == 0) {
                this.cells[stairEnd.row][stairEnd.col].type = STAIR_DN;
                stairEnd.key = "down"
            } else {
                this.cells[stairEnd.row][stairEnd.col].type = STAIR_UP;
                stairEnd.key = "up"
            }
            stairs.push(stairEnd)
        }
        this.stair = stairs;
    },

    getStairEnds:function() {
        var cells = this.cells,
            stairEnds = [];
        for (var i = 0; i < this.n_i; i++) {
            var row = i * 2 + 1;
            for (var g = 0; g < this.n_j; g++) {
                var col = g * 2 + 1;
                if (this.cells[row][col].type == STAIR_DN || this.cells[row][col].type == STAIR_UP)
                    continue;

                var directions = Object.keys(stair_end);
                for(var j=0; j<directions.length; j++){
                    var direction = directions[j];
                    if (this.checkTunnel(cells, row, col, stair_end[direction])) {
                        var stairEnd = {
                            row: row,
                            col: col,
                            dir: direction
                        };
                        var nextDir = stair_end[direction].next;
                        stairEnd.next_row = stairEnd.row + nextDir[0];
                        stairEnd.next_col = stairEnd.col + nextDir[1];
                        stairEnds.push(stairEnd)
                    }
                }
            }
        }

        return stairEnds;
    },

    // d will be an object like
    // east : {
    //   walled : [[-1, -1], [-1, 0], [-1, 1], [0, 1], [1, 1], [1, 0], [1, -1]],
    //   corridor : [[0, 0], [0, -1], [0, -2]],
    //   stair : [0, 0],
    //   next : [0, -1]
    // }
    checkTunnel:function(cells, row, col, d) {
        if (d.corrider) {
            for(var i=0; i<d.corridor.length; i++){
                var offset=d.corrider[i];
                if (cells[row + offset[0]])
                    if (cells[row + offset[0]][col + offset[1]].type != CORRIDOR)
                        return false;
            }
        }
        if (d.walled) {
            for(var i=0; i<d.walled.length; i++){
                var offset=d.walled[i];
                if (cells[row + offset[0]])
                    if (cells[row + offset[0]][col + offset[1]].type != NOTHING)
                        return false;
            }
        }
        return true;
    },

    getStairCount:function() {
        var stairConfig = this.config["add_stairs"];
        var stairCount = 0;
        if (stairConfig.title == "Many") {
            var count = this.colCount * this.rowCount;
            stairCount = 3 + random(Math.floor(count / 1E3))
        } else if (stairConfig.title == "Yes")
            stairCount = 2;
        return stairCount;
    },

    cleanDungeon:function() {
        var deadendConfig = this.config["remove_deadends"];
        if (deadendConfig.title != "none")
            this.removeDeadends(deadendConfig.pct);
        this.fixDoors();
        this.emptyBlocks();
    },

    removeDeadends:function(pctToRemove) {
        for (var i = 0; i < this.n_i; i++) {
            var row = i * 2 + 1;
            for (var j = 0; j < this.n_j; j++) {
                var col = j * 2 + 1;
                if (this.cells[row][col].type != NOTHING &&
                    this.cells[row][col].type != STAIR_DN &&
                    this.cells[row][col].type != STAIR_UP) {
                    if (pctToRemove == 100 || random(100) < pctToRemove){
                        this.removeDeadCell(this.cells, row, col);
                    }
                }
            }
        }
    },

    removeDeadCell:function(cells, row, col){
        // we can only remove corridor tiles
        if (cells[row][col].type != CORRIDOR)
            return;

        var directions = [[1,0],[0,1],[-1,0],[0,-1]];
        var openDirection = null;

        for(var i=0;i<directions.length;i++){
            var dir = directions[i];
            var rowOff = row+dir[0];
            var colOff = col+dir[1];

            if(!(cells[rowOff] && cells[rowOff][colOff].type == NOTHING ||
                cells[rowOff] && cells[rowOff][colOff].type == PERIMETER)){
                if(openDirection != null) {
                    return;
                }
                openDirection = dir;
            }
        }

        // close THIS cells and check the nearby open cells
        cells[row][col].type = NOTHING;
        if(openDirection != null)
            this.removeDeadCell(cells, row+openDirection[0], col+openDirection[1]);
    },

    collapseTunnels:function(pctToRemove, closeTable) {
        for (var i = 0; i < this.n_i; i++) {
            var row = i * 2 + 1;
            for (var j = 0; j < this.n_j; j++) {
                var col = j * 2 + 1;
                if (this.cells[row][col].type != NOTHING &&
                    this.cells[row][col].type != STAIR_DN &&
                    this.cells[row][col].type != STAIR_UP) {
                    if (pctToRemove == 100 || random(100) < pctToRemove){
                        this.collapse(row, col, closeTable);
                    }
                }
            }
        }
    },

    collapse:function(row, col, closeTable) {
        var cells = this.cells;
        if (this.cells[row][col].type != CORRIDOR)
            return;

        var keys = Object.keys(closeTable);
        for(var i=0; i<keys.length; i++){
            var direction = keys[i];
            var item = closeTable[direction];
            if (checkTunnel(cells, row, col, item)) {
                if (item.close) {
                    // item is being closed, set offset cells to NOTHING
                    for(var j=0; j<item.close.length;j++){
                        var offset = item.close[j];
                        cells[row + offset[0]][col + offset[1]].type = NOTHING;
                    }
                }
                if (item.open){
                    // item is being opened, set the offset cells to CORRIDOR
                    cells[row + item.open[0]][col + item.open[1]].type = CORRIDOR;
                }
                if (item.recurse){
                    //cells[row + item.recurse[0], col + item.recurse[1]] = 5;
                    this.collapse(row + item.recurse[0], col + item.recurse[1], closeTable);
                }
            }
        }
        this.cells = cells;
    },

    // check for and remove colliding doors
    fixDoors:function() {
        var roomPositions = {}, rooms = [];

        for(var i=0; i<this.room.length; i++){
            var room = this.room[i];

            // TODO: Why are some rooms NULL here?
            if(!room)
                continue;

            var roomId = room.id;
            var directions = Object.keys(room.door);
            for(var j=0; j<directions.length; j++){
                var direction = directions[j];
                var doors = [];
                for(var k=0; k<room.door[direction].length; k++){
                    var door = room.door[direction][k];
                    //if (this.cells[door.row][door.col] == CORRIDOR) {
                        var posKey = door.row + "," + door.col;
                        if (roomPositions[posKey])
                            doors.push(door);
                        else {
                            if (door.out_id) {
                                var existingRoom = this.room[door.out_id];
                                var l = opposite[direction];
                                door.out_id = {};
                                door.out_id[roomId] = door.out_id;
                                door.out_id[door.out_id] = roomId;
                                existingRoom.door[l].push(door);
                            }
                            doors.push(door);
                            roomPositions[posKey] = true;
                        }
                    //}
                }

                if (doors.length) {
                    room.door[direction] = doors;
                    rooms = rooms.concat(doors)
                } else {
                    room.door[direction] = [];
                }
            }
        }
        this.door = rooms;
    },

    emptyBlocks:function() {
        var cells = this.cells;
        for (var row = 0; row <= this.rowCount; row++) {
            for (var col = 0; col <= this.colCount; col++)
                if (cells[row][col].type == BLOCKED)
                    cells[row][col].type = NOTHING;
        }
        this.cells = cells;
    }
};