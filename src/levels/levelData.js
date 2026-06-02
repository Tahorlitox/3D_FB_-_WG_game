export const teamworkLevels = [
    {
        name: "Forest Temple",
        theme: "forest_temple",
        spawn1: [0, 2, 6],
        spawn2: [0, 5, 6],
        layout: [
            // --- Floor 1: Starting Area ---
            { type: 'platform', shape: 'box', size: [4, 1, 24], pos: [0, 0, 0] }, 
            { type: 'platform', shape: 'box', size: [4, 1, 12], pos: [0, 4.5, 6] }, 
            
            // Fire hazard area
            { type: 'platform', shape: 'curve', path: [[0, 0.5, -12], [0, -0.5, -14], [0, 0.5, -16]], width: 4, thickness: 0.5 },
            { type: 'hazard', kind: 'fire', size: [4, 0.5, 4], pos: [0, 0, -14], harmfulTo: 1 },
            { type: 'collectible', kind: 'fire', pos: [0, 1.5, -14] },
            
            // platform between hazards
            { type: 'platform', shape: 'box', size: [4, 1, 4], pos: [0, 0, -18] },
            
            // Water hazard area
            { type: 'platform', shape: 'curve', path: [[0, 0.5, -20], [0, -0.5, -22], [0, 0.5, -24]], width: 4, thickness: 0.5 },
            { type: 'hazard', kind: 'water', size: [4, 0.5, 4], pos: [0, 0, -22], harmfulTo: 0 },
            { type: 'collectible', kind: 'water', pos: [0, 1.5, -22] },
            
            // platform after hazards
            { type: 'platform', shape: 'box', size: [4, 1, 4], pos: [0, 0, -26] },
            { type: 'platform', shape: 'box', size: [4, 3, 6], pos: [0, 1.5,-31] },
            { type: 'platform', shape: 'rightTrapezoid', size: { bBase: 6, tBase: 3, height: 2, depth: 4 }, pos: [2, 3, -34], rotation: [0, -Math.PI / 2, 0] },
            
            // --- Floor 2: Lever and Moving Platform ---
            { type: 'platform', shape: 'box', size: [4, 1, 20], pos: [0, 10, 2] },
            { type: 'platform', shape: 'box', size: [4, 1, 12], pos: [0, 6.5, -12] },
            { type: 'platform', shape: 'curve', path: [[0, 7, -18], [0, 6, -20], [0, 7, -22]], width: 4, thickness: 0.5 },
            { type: 'hazard', kind: 'neutral', size: [4, 0.5, 4], pos: [0, 6.5, -20], harmfulTo: 'both' },
            { type: 'platform', shape: 'box', size: [4, 1, 6], pos: [0, 6.5, -25] },
            {
                type: 'mechanism',
                kind: 'lever',
                pos: [0, 11, 0], 
                color: 'yellow', 
                linksTo: {
                    type: 'movingPlatform',
                    size: [4, 0.5, 4],
                    path: [ [0, 15, 10], [0, 12, 10] ], 
                    speed: 0.03
                }
            },

            // --- Floor 3: Pusher Puzzle and Goal ---
            { type: 'platform', shape: 'box', size: [4, 1, 22], pos: [0, 15, -3] },
            { type: 'platform', shape: 'box', size: [4, 1, 22], pos: [0, 13, -23] },
            {
                type: 'mechanism',
                kind: 'pressurePlate', 
                pos: [0, 15.5, 0],   
                color: '#9f7aea',      
                size: [1, 0.2, 1],
                linksTo: {
                    name: 'floor3Gate',    
                    type: 'movingPlatform', 
                    size: [4, 0.5, 4],       
                    path: [[0, 19.8, -30.5], [0, 14, -30.5]],  
                    speed: 0.03
                }
            },
            {
                type: 'mechanism',
                kind: 'pressurePlate', 
                pos: [0, 20.5, -23],    
                size: [1, 0.2, 1],
                linksTo: { name: 'floor3Gate' }
            },

            // Floor 4 : moveable pushable objects and collectibles
            { type: 'platform', shape: 'box', size: [4, 1, 41], pos: [0, 20, -8] },
            { type: 'platform', shape: 'rightTrapezoid', size: { bBase: 10, tBase: 6, height: 3, depth: 4 }, pos: [-2, 20, -12], rotation: [0, Math.PI / 2, 0] }, 
            { type: 'pushable', shape: 'box', size: [2, 2, 2], pos: [0, 23, -14] },
            { type: 'platform', shape: 'box', size: [4, 6, 6], pos: [0, 23, 10] },
            { type: 'collectible', kind: 'water', pos: [0, 27, 10] },

            // Final floor: goal
            { type: 'platform', shape: 'box', size: [4, 1, 32], pos: [0, 26, -17] },
            { type: 'platform', shape: 'rightTrapezoid', size: { bBase: 6, tBase: 4, height: 1, depth: 4 }, pos: [2, 29.5, -1], rotation: [0, -Math.PI / 2, 0] }, 
            { type: 'platform', shape: 'rightTrapezoid', size: { bBase: 8, tBase: 4, height: 4.5, depth: 4 }, pos: [-2, 26, -1], rotation: [0, Math.PI / 2, 0] },
            { type: 'platform', shape: 'box', size: [4, 3.5, 6], pos: [0, 24.5, -4] },
            { type: 'goal', kind: 'fire', pos: [-2, 28, -27] },
            { type: 'goal', kind: 'water', pos: [-2, 28, -31] },

            // --- OUTER WALLS ---
            { type: 'platform', shape: 'box', size: [12, 2, 60], pos: [0, -1.5, -12] },
            { type: 'platform', shape: 'box', size: [12, 2, 60], pos: [0, 43, -12] },
            { type: 'platform', shape: 'box', size: [12, 56, 2], pos: [0, 16, 13] },
            { type: 'platform', shape: 'box', size: [12, 56, 2], pos: [0, 16, -35] },
            { type: 'platform', shape: 'box', size: [2, 56, 60], pos: [-3, 16, -12] },
            { type: 'platform', shape: 'box', size: [2, 56, 60], pos: [3, 16, -12] }
        ]
    },
    {
        name: "Portal Sanctuary",
        theme: "forest_temple",
        spawn1: [0, 1.5, 6],
        spawn2: [0, 1.5, 9],
        layout: [
            // Floor 1: Start
            { type: 'platform', shape: 'box', size: [4, 1, 16], pos: [0, 0, 8] },
            { type: 'speedBoost', pos: [0, 1.2, 4] },
            
            // Crumbling platforms path
            { type: 'crumblingPlatform', size: [3, 0.5, 3], pos: [0, 0, -2] },
            { type: 'crumblingPlatform', size: [3, 0.5, 3], pos: [0, 0, -7] },
            { type: 'crumblingPlatform', size: [3, 0.5, 3], pos: [0, 0, -12] },
            
            // Platform with teleporter 1
            { type: 'platform', shape: 'box', size: [4, 1, 6], pos: [0, 0, -18] },
            { type: 'teleporter', color: '#3b82f6', pos: [0, 0.6, -18], targetPos: [0, 8.6, 6] },
            { type: 'collectible', kind: 'fire', pos: [0, 1.5, -2] },
            { type: 'collectible', kind: 'water', pos: [0, 1.5, -12] },

            // Floor 2: Destination of portal 1
            { type: 'platform', shape: 'box', size: [4, 1, 8], pos: [0, 8, 6] },
            { type: 'teleporter', color: '#3b82f6', pos: [0, 8.6, 6], targetPos: [0, 0.6, -18] },
            
            // Pressure Plate and gate
            { type: 'platform', shape: 'box', size: [4, 1, 10], pos: [0, 8, -6] },
            {
                type: 'mechanism',
                kind: 'pressurePlate',
                pos: [0, 8.6, 8],
                color: '#ef4444',
                size: [1, 0.2, 1],
                linksTo: {
                    name: 'sanctuaryGate',
                    type: 'movingPlatform',
                    size: [4, 0.5, 4],
                    path: [[0, 10.8, -1.5], [0, 7, -1.5]],
                    speed: 0.03
                }
            },
            {
                type: 'mechanism',
                kind: 'pressurePlate',
                pos: [0, 8.6, -6],
                size: [1, 0.2, 1],
                linksTo: { name: 'sanctuaryGate' }
            },
            
            // Trampoline jump area
            { type: 'platform', shape: 'box', size: [4, 1, 8], pos: [0, 8, -18] },
            { type: 'trampoline', size: [2, 0.4, 2], pos: [0, 8.6, -18], force: 0.65 },
            
            // High ledge
            { type: 'platform', shape: 'box', size: [4, 1, 10], pos: [0, 17, -10] },
            { type: 'collectible', kind: 'neutral', pos: [0, 18.5, -10] },
            
            // Goal doors
            { type: 'goal', kind: 'fire', pos: [-1.2, 18.5, -12] },
            { type: 'goal', kind: 'water', pos: [1.2, 18.5, -12] },

            // Outer walls
            { type: 'platform', shape: 'box', size: [12, 2, 60], pos: [0, -1.5, -12] },
            { type: 'platform', shape: 'box', size: [12, 2, 60], pos: [0, 30, -12] },
            { type: 'platform', shape: 'box', size: [12, 40, 2], pos: [0, 10, 13] },
            { type: 'platform', shape: 'box', size: [12, 40, 2], pos: [0, 10, -35] },
            { type: 'platform', shape: 'box', size: [2, 40, 60], pos: [-3, 10, -12] },
            { type: 'platform', shape: 'box', size: [2, 40, 60], pos: [3, 10, -12] }
        ]
    },
    {
        name: "Trampoline Heights",
        theme: "forest_temple",
        spawn1: [0, 1.5, 6],
        spawn2: [0, 1.5, 9],
        layout: [
            // Floor 1: Start
            { type: 'platform', shape: 'box', size: [4, 1, 16], pos: [0, 0, 8] },
            { type: 'speedBoost', pos: [0, 1.5, 4] },
            
            // Trampolines to jump up
            { type: 'trampoline', size: [2, 0.4, 2], pos: [0, 0.6, 12], force: 0.6 },
            
            // Floating platform 1
            { type: 'platform', shape: 'box', size: [4, 1, 4], pos: [0, 6, 2] },
            { type: 'collectible', kind: 'fire', pos: [0, 7.5, 2] },

            // Bouncy trampoline at y=6
            { type: 'platform', shape: 'box', size: [4, 1, 4], pos: [0, 6, -6] },
            { type: 'trampoline', size: [2, 0.4, 2], pos: [0, 6.6, -6], force: 0.7 },

            // High Platform at y=14
            { type: 'platform', shape: 'box', size: [4, 1, 8], pos: [0, 14, -6] },
            { type: 'collectible', kind: 'water', pos: [0, 15.5, -6] },

            // Crumbling platforms
            { type: 'crumblingPlatform', size: [3, 0.5, 3], pos: [0, 14, 2] },
            { type: 'crumblingPlatform', size: [3, 0.5, 3], pos: [0, 14, 8] },
            
            // Moving platform
            {
                type: 'mechanism',
                kind: 'lever',
                pos: [0, 15, -8],
                color: 'cyan',
                linksTo: {
                    type: 'movingPlatform',
                    size: [4, 0.5, 4],
                    path: [[0, 18, 14], [0, 18, 20]],
                    speed: 0.04
                }
            },
            
            // Final goals platform at y=20
            { type: 'platform', shape: 'box', size: [4, 1, 10], pos: [0, 20, 20] },
            { type: 'goal', kind: 'fire', pos: [-1.2, 21.5, 20] },
            { type: 'goal', kind: 'water', pos: [1.2, 21.5, 20] },

            // Outer walls
            { type: 'platform', shape: 'box', size: [12, 2, 60], pos: [0, -1.5, 12] },
            { type: 'platform', shape: 'box', size: [12, 2, 60], pos: [0, 32, 12] },
            { type: 'platform', shape: 'box', size: [12, 40, 2], pos: [0, 10, 27] },
            { type: 'platform', shape: 'box', size: [12, 40, 2], pos: [0, 10, -15] },
            { type: 'platform', shape: 'box', size: [2, 40, 60], pos: [-3, 10, 6] },
            { type: 'platform', shape: 'box', size: [2, 40, 60], pos: [3, 10, 6] }
        ]
    }
];

export const competitionLevels = [
    {
        name: "Duel Arena",
        theme: "forest_temple",
        spawn1: [-6, 1.5, 2],
        spawn2: [6, 1.5, 2],
        layout: [
            { type: 'platform', shape: 'box', size: [3, 1, 3], pos: [-6, 1, 0] }, 
            { type: 'platform', shape: 'box', size: [3, 1, 3], pos: [6, 1, 0] },
            { type: 'platform', shape: 'box', size: [2, 1, 6], pos: [-6, 3, -8] }, 
            { type: 'platform', shape: 'box', size: [2, 1, 6], pos: [6, 3, -8] },
            { type: 'platform', shape: 'box', size: [2, 1, 2], pos: [-3, 5, -15] }, 
            { type: 'platform', shape: 'box', size: [2, 1, 2], pos: [3, 5, -15] },
            { type: 'platform', shape: 'box', size: [8, 1, 3], pos: [0, 7, -20] },
            { type: 'hazard', kind: 'fire', size: [2, 0.5, 2], pos: [-6, 3.75, -6], harmfulTo: 1 }, 
            { type: 'hazard', kind: 'water', size: [2, 0.5, 2], pos: [6, 3.75, -6], harmfulTo: 0 }, 
            { type: 'goal', kind: 'fire', pos: [-1.5, 8.5, -20] }, 
            { type: 'goal', kind: 'water', pos: [1.5, 8.5, -20] },
            { type: 'collectible', kind: 'fire', pos: [-6, 2, -4] }, 
            { type: 'collectible', kind: 'water', pos: [6, 2, -4] },
            { type: 'collectible', kind: 'fire', pos: [-6, 4, -12] }, 
            { type: 'collectible', kind: 'water', pos: [6, 4, -12] }
        ]
    },
    {
        name: "Portal Chase",
        theme: "forest_temple",
        spawn1: [-6, 1.5, 2],
        spawn2: [6, 1.5, 2],
        layout: [
            // Start platforms
            { type: 'platform', shape: 'box', size: [3, 1, 3], pos: [-6, 1, 0] }, 
            { type: 'platform', shape: 'box', size: [3, 1, 3], pos: [6, 1, 0] },
            // Speed boost
            { type: 'speedBoost', pos: [-6, 1.8, -1] }, 
            { type: 'speedBoost', pos: [6, 1.8, -1] },
            
            // Portals leading to second layer
            { type: 'teleporter', color: '#ef4444', pos: [-6, 1.6, -2], targetPos: [-3, 8.6, -10] },
            { type: 'teleporter', color: '#3b82f6', pos: [6, 1.6, -2], targetPos: [3, 8.6, -10] },
            
            // Platform at y=8
            { type: 'platform', shape: 'box', size: [4, 1, 4], pos: [-3, 8, -10] }, 
            { type: 'platform', shape: 'box', size: [4, 1, 4], pos: [3, 8, -10] },
            { type: 'teleporter', color: '#ef4444', pos: [-3, 8.6, -10], targetPos: [-6, 1.6, -2] },
            { type: 'teleporter', color: '#3b82f6', pos: [3, 8.6, -10], targetPos: [6, 1.6, -2] },

            // Collectibles on layer 2
            { type: 'collectible', kind: 'fire', pos: [-3, 9.5, -10] }, 
            { type: 'collectible', kind: 'water', pos: [3, 9.5, -10] },

            // Crumbling platforms leading to goal
            { type: 'crumblingPlatform', size: [2, 0.4, 2], pos: [-2, 8, -16] },
            { type: 'crumblingPlatform', size: [2, 0.4, 2], pos: [2, 8, -16] },

            // Goal platform at y=10
            { type: 'platform', shape: 'box', size: [8, 1, 3], pos: [0, 10, -22] },
            { type: 'goal', kind: 'fire', pos: [-1.5, 11.5, -22] }, 
            { type: 'goal', kind: 'water', pos: [1.5, 11.5, -22] }
        ]
    }
];

export const ruinsLevels = [
    {
        name: "Ancient Ruins Temple",
        theme: "temple_ruins",
        spawn1: [-3, 1.5, 8],
        spawn2: [3, 1.5, 8],
        layout: [
            // --- DECORATIVE ELEMENTS: Trees & Foliage ---
            { type: 'decor', kind: 'tree', pos: [-7, 0, 10] },
            { type: 'decor', kind: 'tree', pos: [7, 0, 10] },
            { type: 'decor', kind: 'tree', pos: [-8, 0, -2] },
            { type: 'decor', kind: 'tree', pos: [8, 0, -2] },
            { type: 'decor', kind: 'tree', pos: [-7, 10, -15] },
            { type: 'decor', kind: 'tree', pos: [7, 10, -15] },
            
            // --- LEVEL GEOMETRY: Columns & Mossy Rocks ---
            // Starting platform
            { type: 'platform', shape: 'box', size: [10, 1, 6], pos: [0, 0, 8] },
            
            // Mossy circular columns (cylinders) to jump across
            { type: 'platform', shape: 'column', size: [1.5, 4, 1.5], pos: [-3, -1, 2] },
            { type: 'platform', shape: 'column', size: [1.5, 5, 1.5], pos: [0, -0.5, -2] },
            { type: 'platform', shape: 'column', size: [1.5, 4, 1.5], pos: [3, -1, -6] },
            
            // Intermediate stone sanctuary
            { type: 'platform', shape: 'box', size: [8, 1, 8], pos: [0, 2, -12] },
            
            // Temple Arch decoration
            { type: 'decor', kind: 'arch', pos: [0, 2.5, -15] },
            
            // Puzzle: Boulder and Pressure Plate
            { type: 'pushable', shape: 'boulder', size: [1.5, 1.5, 1.5], pos: [-2, 3, -12], mass: 2.0 },
            {
                type: 'mechanism',
                kind: 'pressurePlate',
                pos: [2, 2.1, -12],
                color: '#eab308',
                size: [1.2, 0.2, 1.2],
                linksTo: {
                    name: 'ruinsLift',
                    type: 'movingPlatform',
                    size: [4, 0.5, 4],
                    path: [[0, 2.5, -22], [0, 12, -22]],
                    speed: 0.02
                }
            },
            
            // Toxic hazard pool (harmful to both)
            { type: 'hazard', kind: 'neutral', size: [16, 0.5, 10], pos: [0, -1.8, -12], harmfulTo: 'both' },
            
            // Floor 2: High temple bridge
            { type: 'platform', shape: 'box', size: [4, 1, 16], pos: [0, 12, -10] },
            { type: 'speedBoost', pos: [0, 13.5, -10] },
            
            // Final crumbling platform step to goal
            { type: 'crumblingPlatform', size: [3, 0.5, 3], pos: [0, 12, 1] },
            
            // Goal platform
            { type: 'platform', shape: 'box', size: [6, 1, 6], pos: [0, 14, 6] },
            { type: 'decor', kind: 'arch', pos: [0, 14.5, 7] },
            { type: 'goal', kind: 'fire', pos: [-1.2, 15.5, 6] },
            { type: 'goal', kind: 'water', pos: [1.2, 15.5, 6] },
            
            // Collectibles
            { type: 'collectible', kind: 'fire', pos: [-3, 2, 2] },
            { type: 'collectible', kind: 'water', pos: [3, 2, -6] },
            { type: 'collectible', kind: 'neutral', pos: [0, 13.5, 1] },

            // Boundary Walls
            { type: 'platform', shape: 'box', size: [20, 2, 50], pos: [0, -3, -4] },
            { type: 'platform', shape: 'box', size: [20, 20, 2], pos: [0, 7, 15] },
            { type: 'platform', shape: 'box', size: [20, 20, 2], pos: [0, 7, -25] },
            { type: 'platform', shape: 'box', size: [2, 20, 50], pos: [-11, 7, -4] },
            { type: 'platform', shape: 'box', size: [2, 20, 50], pos: [11, 7, -4] }
        ]
    }
];
