Dungeon.serializeFields = [
    'cells',
    'colCount',
    'rowCount'
];

Dungeon.standardConfig = {
    dungeon_layout : "rectangle",
    dungeon_size : "medium",
    add_stairs : "yes",
    room_layout : "complex",
    room_size : "small",
    doors : "deathtrap",
    corridor_layout : "straight",
    remove_deadends : "all"
};

Dungeon.randomConfig = function(){
    return {
        dungeon_layout: randomElement(Dungeon.configOptions.dungeon_layout),
        dungeon_size: "small",// randomElement(Dungeon.configOptions.dungeon_size),
        add_stairs: randomElement(Dungeon.configOptions.add_stairs),
        room_layout: randomElement(Dungeon.configOptions.room_layout),
        room_size: randomElement(Dungeon.configOptions.room_size),
        doors: randomElement(Dungeon.configOptions.doors),
        corridor_layout: randomElement(Dungeon.configOptions.corridor_layout),
        remove_deadends: randomElement(Dungeon.configOptions.remove_deadends)
    };
}

var NOTHING = 0, ROOM = 2, CORRIDOR = 3, PERIMETER = 4, BLOCKED = 5, ARCH = 7, PORTC = 6,
 DOOR = 8, LOCKED = 9, TRAPPED = 10, SECRET = 11, STAIR_UP = 12, STAIR_DN = 13;

var di = {north : -1,south : 1,west : 0,east : 0};
var dj = {north : 0,south : 0,west : -1,east : 1};
var dj_dirs = Object.keys(dj).sort();
//var dj_dirs = $H(dj).keys().sort();
var opposite = {north : "south",south : "north",west : "east",east : "west"};

Dungeon.gen_data = {
	"Dungeon Name" : ["The ${ Dungeon Type } of ${ Dire Horror } ${ Dungeon Horror }", "The ${ Lost Dungeon } ${ Dungeon Type } of ${ Dungeon Horror }", "The ${ Dungeon Type } of ${ lt The Darklord }", "The ${ Lost Dungeon } ${ Dungeon Type } of ${ lt The Darklord }"],
	"Lost Dungeon" : ["Black", "Dark", "Dread", "Forsaken", "Lost", "Secret"],
	"Dungeon Type" : ["Barrow", "Catacombs", "Caverns", "Chambers", "Crypts", "Cyst", "Delve", "Dungeon", "Gauntlet", "Halls", "Hive", "Labyrinth", "Lair", "Pit", "Prison", "Sanctum", "Sepulcher", "Shrine", "Temple", "Tomb", "Tunnels", "Undercrypt", "Vaults", "Warrens"],
	"Dire Horror" : ["${ Bloody Epithet }", "${ Dark Epithet }", "${ Dire Epithet }", "${ Eldritch Epithet }", "${ Fiendish Epithet }", "${ Mighty Epithet }"],
	"Bloody Epithet" : ["Bloody", "Crimson", "Ghastly", "Gruesome"],
	"Dark Epithet" : ["Aphotic", "Black", "Dark", "Dismal", "Gloomy", "Tenebrous", "Shadowy", "Sunless"],
	"Dire Epithet" : ["Baleful", "Cruel", "Dire", "Grim", "Horrendous", "Merciless", "Poisonous", "Sinister", "Treacherous", "Unspeakable", "Woeful"],
	"Eldritch Epithet" : ["Arcane", "Demonic", "Eldritch", "Elemental", "Fiendish", "Infernal", "Unearthly"],
	"Fiendish Epithet" : ["Abyssal", "Accursed", "Baatorian", "Black", "Corrupt", "Damned", "Demonic", "Fallen", "Fell", "Fiendish", "Hellish", "Malefic", "Malevolent", "Malign", "Profane", "Vile", "Wicked"],
	"Mighty Epithet" : ["Adamant", "Awesome", "Indomitable", "Mighty", "Terrible"],
	"Dungeon Horror" : ["Ages", "Annihilation", "Chaos", "Death", "Devastation", "Doom", "Evil", "Horror", "Madness", "Malice", "Necromancy", "Nightmares",
		"Ruin", "Secrets", "Sorrows", "Souls", "Terror", "Woe", "Worms"],
	"The Darklord" : ["${ Named Darklord }", "${ Darklord Name }", "${ Darklord Name } the ${ Darklord Epithet }", "The ${ Monster Epithet } ${ Noble Title }"],
	"Named Darklord" : ["Emirkol the Chaotic", "Gothmog of Udun", "Kas the Bloody", "Kas the Betrayer", "Lord Greywulf", "Marceline the Vampire Queen", "Shiva the Destroyer", "The Goblin King", "Ulfang the Black", "Zeiram the Lich"],
	"Darklord Name" : ["${ gen_name Draconic }", "${ gen_name Gothic }", "${ gen_name Fiendish }"],
	"Darklord Epithet" : ["${ Bloody Epithet }", "${ Dire Epithet }", "${ Eldritch Epithet }", "${ Fiendish Epithet }", "${ Insane Epithet }", "${ Mighty Epithet }", "${ Darkmage }"],
	"Insane Epithet" : ["Deranged", "Insane", "Lunatic", "Mad", "Possessed"],
	"Darkmage" : ["Archmage", "Enchantress", "Necromancer", "Pontifex", "Sorceror", "Warlock", "Witch"],
	"Monster Epithet" : ["Demon", "Gargoyle", "Lich", "Shadow", "Vampire", "Wraith", "Wyrm"],
	"Noble Title" : ["Baron", "Count", "Duke", "Knight", "Lord", "Warlord", "Baroness", "Countess", "Duchess", "Knight", "Emperor", "King", "Prince", "Tyrant", "Empress", "Princess", "Queen"]
};

Dungeon.name_set = {
	Draconic : ["Abdi", "Abiditaan", "Abiesuuh", "Ammiditana", "Ammisaduka", "Amurru", "Apilsin", "Arammadara", "Arsaces", "Asmadu", "Balshazzar", "Berossus", "Bhhazuum", "Burnaburiash", "Daad", "Ditanu", "Gezer", "Heana", "Ibni", "Ilima", "Iptiyamuta", "Kadashman", "Kheba", "Maam", "Milkilu", "Nabonidus", "Nabunaid", "Nabupolassar", "Namhuu", "Namzuu", "Nebuchadnezzer", "Ninus", "Ninyas", "Obares", "Saamsuiluna", "Sheshbazzar", "Sinmubaliit", "Sumalika", "Sumula", "Suni", "Tattenai", "Tuubtiyamuta", "Yaamkuuzzuhalamma", "Zabium", "Zuummabu", "Abiesha", "Ammisaduga", "Anunnaki", "Atraharsis", "Baal", "Bel", "Belshimmanni", "Bilit", "Dagon", "Damuzi", "Enki", "Enlil", "Enmerkar", "Gilgamesh", "Gudea", "Hammurabi", "Kur", "Marduk", "Milit", "Nergal", "Ninazu", "Ningirsu", "Sabium", "Samsuditana", "Samugan", "Sangusu", "Shullat", "Sin", "Sumuabum", "Sumulael", "Utu"],
	Fiendish : ["Abaddon", "Abalam", "Abraxas", "Abyzou", "Adramelech", "Aeshma", "Agares", "Ahriman", "Akvan", "Alloces", "Amon", "Anamalech", "Andhaka", "Anzu", "Armaros", "Asakku", "Astaroth", "Bael", "Balberith", "Baphomet", "Barbatos", "Behemoth", "Beleth", "Belphegor", "Charun", "Chemosh", "Culsu", "Dagon", "Drekavac", "Eblis", "Eligos", "Euryale", "Focalor", "Forneus", "Gaderel", "Gaki", "Gamigin", "Glasya", "Gomory", "Gusoyn", "Halphas", "Haures", "Iblis", "Kali", "Kasadya", "Kimaris", "Lamashtu", "Lechies", "Leraie", "Lilith", "Malaphar", "Malphas", "Malthus", "Mammon", "Mara", "Marbas", "Maricha", "Mastema", "Melchiresa", "Mephistopheles", "Merihem", "Moloch", "Naberus", "Naphula", "Ninurta", "Oriax", "Orobos", "Pazuzu", "Phenex", "Pruslas", "Rakshasa", "Raum", "Rumyal", "Saleos", "Samael", "Semyaz", "Shedim", "Sthenno", "Surgat", "Ukobach", "Valac", "Vapula", "Vassago", "Vepar", "Vephar", "Xaphan", "Yeterel", "Zagan", "Zepar"],
	Gothic : ["Ablabius", "Achila", "Agila", "Agiwulf", "Agriwulf", "Aidoingus", "Aithanarid", "Alaric", "Alatheus", "Alaviv", "Alica", "Aligern", "Alla", "Amal", "Amalaric", "Ammius", "Anagastes", "Andagis", "Anianus", "Ansila", "Ansis", "Aoric", "Apahida", "Ardabur", "Ardaric", "Argaith", "Ariaric", "Arimir", "Arius", "Arnegliscus", "Arvandus", "Asbad", "Aspar", "Ataulf", "Ataulph", "Athalaric", "Athanagild", "Athanaric", "Atharid", "Athaulf", "Babai", "Badua", "Baduila", "Baza", "Berig", "Berimud", "Berimund", "Bessa", "Bessas", "Bessi", "Beuca", "Beucad", "Bigelis", "Bilimer", "Borani", "Braga", "Brandila", "Candac", "Cannabas", "Cannabaudes", "Cethegus", "Chindasuinth", "Cniva", "Cnivida", "Colias", "Crocus", "Cunigast", "Cunimund", "Cyrila", "Dubius", "Duda", "Ebermud", "Eberwolf", "Ebrimud", "Edica", "Eraric", "Eriulf", "Ermanaric", "Ermelandus", "Ervig", "Euric", "Eutharic", "Farnobius", "Fastida", "Feletheus", "Feva", "Filimer", "Flaccitheus", "Fravitta", "Fredegar", "Fretela", "Frideric", "Fridigern", "Frigeridus", "Frithila", "Fritigern", "Gadaric", "Gainas", "Gaiseric", "Galindo", "Galindus", "Gaut", "Gauterit", "Geberic", "Gelimer", "Gento", "Gerung", "Gesalec", "Gesimund", "Getica", "Goar", "Goddas", "Godegisel", "Godigisclus", "Goiaricus", "Gouththas", "Gundehar", "Gundiok", "Gundobad", "Gunteric", "Gunthigis", "Gutthikas", "Hadubrand", "Heldebald", "Heldefredus", "Heribrand", "Hermangild", "Hermenigild", "Herminafrid", "Hernegliscus", "Hildebad", "Hildebrand", "Hilderic", "Hilderith", "Himnerith", "Hisarna", "Hulmul", "Huml", "Huneric", "Hunigild", "Hunimund", "Hunulf", "Hunumund", "Ibba", "Ildebad", "Inna", "Irnfried", "Jordanes", "Lagariman", "Lampridius", "Leovigild", "Leuvibild", "Livila", "Marcomir", "Modaharius", "Modares", "Munderic", "Mundo", "Namatius", "Naulabates", "Nidada", "Niketas", "Odoin", "Odotheus", "Odovacar", "Ostrogotha", "Osuin", "Ovida", "Patza", "Radagaisus", "Rausimod", "Recared", "Reccared", "Recceswinth", "Rechiar", "Rechimund", "Recitach", "Rekitach", "Remismund",  "Respa", "Retemeris", "Rhima", "Ricimer", "Rictiovarus", "Rikiar", "Roderic", "Rodolf", "Roduulf", "Rudesind", "Saba", "Sadagares", "Safrax", "Salla", "Sangiban", "Sansalas", "Saphrax", "Sarus", "Segeric", "Selenas", "Shapur", "Sidimund", "Sigeric", "Sigesar", "Sigibald", "Sigismund", "Sigisvult", "Sindila", "Sisbert", "Sisebut", "Sisenand", "Soas", "Suatrius", "Sueridus", "Sunericus", "Sunnia", "Tanais", "Tanca", "Teias", "Teja", "Tharuaro", "Thela", "Theodahad", "Theodehad", "Theodemer", "Theoderic", "Theoderid", "Theodoric", "Theodulf", "Theudegisel", "Theudegisklos", "Theudis", "Thidrek", "Thiudimir", "Thorismud", "Thorismund", "Thrasamund", "Thrasaric", "Thraustila", "Totila", "Tribigild", "Tufa", "Tuluin", "Ulfilas", "Unigild", "Unila", "Unimund", "Uraias", "Valamer", "Valamir", "Valaravans", "Valia", "Vandalarius", "Vandil", "Veduco", "Vetericus", "Vetranio", "Videric", "Vidigoia", "Vidimir", "Viliaris", "Vinitharius", "Visimar", "Vithimiris", "Vithmiris", "Vitigis", "Vittamar", "Vultuulf", "Wala", "Walahmar", "Wallia", "Wamba", "Wella", "Winguric", "Witige", "Wittigis", "Wittiza"]
};

Dungeon.configOptions = {
	dungeon_layout : {
		square : {title : "Square",aspect : 1},
		rectangle : {title : "Rectangle",aspect : 0.8},
		box : {title : "Box",aspect : 1,mask : [[1, 1, 1], [1, 0, 1], [1, 1, 1]]},
		cross : {title : "Cross",aspect : 1,mask : [[0, 1, 0], [1, 1, 1], [0, 1, 0]]},
		dagger : {title : "Dagger",aspect : 1.3,mask : [[0, 1, 0], [1, 1, 1], [0, 1, 0], [0, 1, 0]]},
		saltire : {title : "Saltire",aspect : 1},
		keep : {title : "Keep",aspect : 1,mask : [[1, 1, 0, 0, 1, 1], [1, 1, 1, 1, 1, 1], [0, 1, 1, 1, 1, 0], [0, 1, 1, 1, 1, 0], [1, 1, 1, 1, 1, 1], [1, 1, 0, 0, 1, 1]]},
		hexagon : {title : "Hexagon",aspect : 0.9},
		round : {title : "Round",aspect : 1}
	},
	dungeon_size : {
		fine : {title : "Fine",size : 200},
		dimin : {title : "Diminiutive",size : 252},
		tiny : {title : "Tiny",size : 318},
		small : {title : "Small",size : 400},
		medium : {title : "Medium",size : 504},
		large : {title : "Large",size : 635},
		huge : {title : "Huge",size : 800},
		gargant : {title : "Gargantuan",size : 1008},
		colossal : {title : "Colossal",size : 1270}
	},
	add_stairs : {
		no : {title : "No"},
		yes : {title : "Yes"},
		many : {title : "Many"}
	},
	room_layout : {
		sparse : {title : "Sparse"},
		scattered : {title : "Scattered"},
		dense : {title : "Dense"},
		complex : {title : "Complex"}
	},
	room_size : {
		small : {title : "Small",size : 2,radix : 2},
		medium : {title : "Medium",size : 2,radix : 5},
		large : {title : "Large",size : 5,radix : 2},
		huge : {title : "Huge",size : 5,radix : 5,huge : 1},
		gargant : {title : "Gargantuan",size : 8,radix : 5,huge : 1},
		colossal : {title : "Colossal",size : 8,radix : 8,huge : 1}
	},
	doors : {
		none : {
            title : "None",
            table:{
                "01-15" : ARCH
            }
        },
		basic : {
            title : "Basic",
            table:{
                "01-15" : ARCH,
                "16-60" : DOOR
            }
        },
		secure : {
            title : "Secure",
            table:{
                "01-15" : ARCH,
                "16-60" : DOOR,
                "61-75" : LOCKED
            }
        },
		standard : {
            title : "Standard",
            table:{
            "01-15" : ARCH,
            "16-60" : DOOR,
            "61-75" : LOCKED,
            "76-90" : TRAPPED,
            "91-100" : SECRET,
            "101-110" : PORTC
            }
        },
		deathtrap : {
            title : "Deathtrap",
            table: {
                "01-15" : ARCH,
                "16-30" : TRAPPED,
                "31-40" : SECRET
            }
        }
	},
	corridor_layout : {
		labyrinth : {title : "Labyrinth",pct : 0},
		errant : {title : "Errant",pct : 50},
		straight : {title : "Straight",pct : 90}
	},
	remove_deadends : {
		none : {title : "None",pct : 0},
		some : {title : "Some",pct : 50},
		all : {title : "All",pct : 100}
	}
};

var stair_end = {
	north : {
		walled : [[1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1], [0, 1], [1, 1]],
		corridor : [[0, 0], [1, 0], [2, 0]],
		stair : [0, 0],
		next : [1, 0]
	},
	south : {
		walled : [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1]],
		corridor : [[0, 0], [-1, 0], [-2, 0]],
		stair : [0, 0],
		next : [-1, 0]
	},
	west : {
		walled : [[-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1], [1, 0], [1, 1]],
		corridor : [[0, 0], [0, 1], [0, 2]],
		stair : [0, 0],
		next : [0, 1]
	},
	east : {
		walled : [[-1, -1], [-1, 0], [-1, 1], [0, 1], [1, 1], [1, 0], [1, -1]],
		corridor : [[0, 0], [0, -1], [0, -2]],
		stair : [0, 0],
		next : [0, -1]
	}
};

Dungeon.seed = Date.now();
Dungeon.setSeed = function(a) {
	Dungeon.seed = typeof a == "number" ? Math.floor(a) : typeof a == "string" ? hash_string(42, a) : Date.now()
}

function random(a) {
    Dungeon.seed = 1103515245 * Dungeon.seed + 12345;
    Dungeon.seed &= 2147483647;
    return a > 1 ? (Dungeon.seed >> 8) % a : 0
};

function hash_string(a, c) {
	var b;
	for (b = 0; b < c.length; b++) {
		a = (a << 5) - a + c.charCodeAt(b);
		a &= 2147483647
	}
	return a;
}

function select_from_table(a) {
	var c;
	if (c = scale_table(a)) {
		c = random(c) + 1;
		var b;
		for (b in a) {
			var d = key_range(b);
			if (c >= d[0] && c <= d[1]) return a[b]
		}
	}
	return "";
}

function scale_table(a) {
	var c = 0,
		b;
	for (b in a) {
		var d = key_range(b);
		if (d[1] > c) c = d[1]
	}
	return c
}

function key_range(a) {
	var c;
	return (c = /(\d+)-00/.exec(a)) ? [parseInt(c[1], 10), 100] : (c = /(\d+)-(\d+)/.exec(a)) ? [parseInt(c[1], 10), parseInt(c[2], 10)] : a == "00" ? [100, 100] : [parseInt(a, 10), parseInt(a, 10)]
}

function randomElement(obj) {
	var result;
	var count = 0;
	for (var prop in obj)
		if (Math.random() < 1/++count)
			result = prop;
	return result;
}

function cmp_int(a, b) {
	return a - b;
}

function shuffle(items) {
	items = items.concat();
	for (var i = items.length - 1; i > 0; i--) {
		var c = random(i + 1),
			d = items[i];
		items[i] = items[c];
		items[c] = d
	}
	return items;
}
