const electronicCategories = [
    // Computing & Mobile
    "Laptop",
    "Smartphone",
    "Tablet",
    "Monitor",
    "Printer",
    "Projector",
    "Smartwatch",
    "Accessories",
    "Mouse",
    "Keyboard",
  
    // Audio & Video
    "TV",
    "Speaker",
    "Home Theater System",
    "Headphone",
    "Earbuds",
    "Soundbar",
    "Microphone",
    "MP3 Player",
  
    // Cameras & Imaging
    "Camera",
    "Camcorder",
    "Drone",
    "Security Camera",
    "Webcam",
  
    // Gaming
    "Gaming Console",
    "Gaming Laptop",
    "Gaming Monitor",
    "VR Headset",
    "Gaming Controller",
    "Joystick",
  
    // Home & Kitchen Electronics
    "Refrigerator",
    "Washing Machine",
    "Microwave",
    "Air Conditioner",
    "Vacuum Cleaner",
    "Coffee Maker",
    "Blender",
    "Toaster",
    "Dishwasher",
    "Electric Kettle",
    "Food Processor",
    "Induction Cooktop",
    "Rice Cooker",
  
    // Personal Care Electronics
    "Trimmer",
    "Hair Dryer",
    "Hair Straightener",
    "Electric Shaver",
    "Epilator",
    "Massager",
    "Electric Toothbrush",
  
    // Smart Home
    "Smart Light",
    "Smart Lock",
    "Smart Plug",
    "Smart Thermostat",
    "Robot Vacuum",
    "Smart Doorbell",
  
    // Others
    "Power Bank",
    "UPS",
    "Surge Protector",
    "Electric Scooter",
    "3D Printer",
    "Fitness Tracker",
    "Car Dash Cam",
  ];
  
  const categoryPriceRanges = {
    // Computing & Mobile
    Laptop: { min: 80000, max: 600000 },
    Smartphone: { min: 30000, max: 400000 },
    Tablet: { min: 25000, max: 250000 },
    Monitor: { min: 20000, max: 350000 },
    Printer: { min: 15000, max: 200000 },
    Projector: { min: 50000, max: 800000 },
    Smartwatch: { min: 10000, max: 150000 },
    Accessories: { min: 2000, max: 50000 },
    Mouse: { min: 3000, max: 50000 },
    Keyboard: { min: 5000, max: 80000 },
  
    // Audio & Video
    TV: { min: 50000, max: 1200000 },
    Speaker: { min: 5000, max: 250000 },
    "Home Theater System": { min: 50000, max: 600000 },
    Headphone: { min: 5000, max: 150000 },
    Earbuds: { min: 5000, max: 50000 },
    Soundbar: { min: 30000, max: 300000 },
    Microphone: { min: 8000, max: 200000 },
    "MP3 Player": { min: 5000, max: 70000 },
  
    // Cameras & Imaging
    Camera: { min: 70000, max: 1200000 },
    Camcorder: { min: 50000, max: 500000 },
    Drone: { min: 100000, max: 1200000 },
    "Security Camera": { min: 10000, max: 200000 },
    Webcam: { min: 5000, max: 80000 },
  
    // Gaming
    "Gaming Console": { min: 80000, max: 250000 },
    "Gaming Laptop": { min: 200000, max: 700000 },
    "Gaming Monitor": { min: 40000, max: 500000 },
    "VR Headset": { min: 50000, max: 400000 },
    "Gaming Controller": { min: 10000, max: 70000 },
    Joystick: { min: 10000, max: 50000 },
  
    // Home & Kitchen Electronics
    Refrigerator: { min: 100000, max: 800000 },
    "Washing Machine": { min: 70000, max: 500000 },
    Microwave: { min: 20000, max: 200000 },
    "Air Conditioner": { min: 150000, max: 700000 },
    "Vacuum Cleaner": { min: 30000, max: 250000 },
    "Coffee Maker": { min: 10000, max: 100000 },
    Blender: { min: 5000, max: 50000 },
    Toaster: { min: 5000, max: 30000 },
    Dishwasher: { min: 150000, max: 600000 },
    "Electric Kettle": { min: 5000, max: 50000 },
    "Food Processor": { min: 20000, max: 150000 },
    "Induction Cooktop": { min: 50000, max: 300000 },
    "Rice Cooker": { min: 10000, max: 100000 },
  
    // Personal Care Electronics
    Trimmer: { min: 5000, max: 50000 },
    "Hair Dryer": { min: 5000, max: 50000 },
    "Hair Straightener": { min: 8000, max: 70000 },
    "Electric Shaver": { min: 10000, max: 100000 },
    Epilator: { min: 10000, max: 80000 },
    Massager: { min: 10000, max: 150000 },
    "Electric Toothbrush": { min: 8000, max: 50000 },
  
    // Smart Home
    "Smart Light": { min: 3000, max: 15000 },
    "Smart Lock": { min: 20000, max: 150000 },
    "Smart Plug": { min: 3000, max: 15000 },
    "Smart Thermostat": { min: 30000, max: 150000 },
    "Robot Vacuum": { min: 100000, max: 600000 },
    "Smart Doorbell": { min: 20000, max: 100000 },
  
    // Others
    "Power Bank": { min: 5000, max: 50000 },
    UPS: { min: 30000, max: 500000 },
    "Surge Protector": { min: 5000, max: 20000 },
    "Electric Scooter": { min: 100000, max: 800000 },
    "3D Printer": { min: 200000, max: 1000000 },
    "Fitness Tracker": { min: 8000, max: 100000 },
    "Car Dash Cam": { min: 15000, max: 150000 },
  };
  
  const electronicBrands = [
    // Computing & Mobile
    "Apple",
    "Samsung",
    "Sony",
    "LG",
    "Dell",
    "HP",
    "Lenovo",
    "Asus",
    "Acer",
    "MSI",
    "Google",
    "Microsoft",
    "Razer",
  
    // Audio & Video
    "Bose",
    "JBL",
    "Sony",
    "Sennheiser",
    "Beats",
    "Harman Kardon",
    "Bang & Olufsen",
    "Marshall",
    "Anker",
    "Shure",
  
    // Cameras & Imaging
    "Canon",
    "Nikon",
    "GoPro",
    "Sony",
    "DJI",
    "Fujifilm",
    "Panasonic",
    "Olympus",
    "Leica",
  
    // Gaming
    "PlayStation",
    "Xbox",
    "Nintendo",
    "Logitech",
    "SteelSeries",
    "Corsair",
    "HyperX",
    "Razer",
    "Alienware",
  
    // Home & Kitchen Electronics
    "Whirlpool",
    "Haier",
    "Bosch",
    "Philips",
    "Panasonic",
    "Electrolux",
    "KitchenAid",
    "Tefal",
    "Morphy Richards",
    "Black+Decker",
    "Dyson",
    "Miele",
  
    // Personal Care Electronics
    "Braun",
    "Philips",
    "Remington",
    "Wahl",
    "Panasonic",
    "Oral-B",
    "Beurer",
  
    // Smart Home & Others
    "Ring",
    "Nest",
    "Eufy",
    "TP-Link",
    "Amazon",
    "Google Nest",
    "Wyze",
    "iRobot",
    "Ecobee",
    "Blink",
    "Arlo",
  ];


  export { electronicCategories, electronicBrands, categoryPriceRanges,
    
};