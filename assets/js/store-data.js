/**
 * Emerald Solutions - Complete Product Catalog Data
 * Water Pump Accessories, Pumping Machines, Controls, Filtration & Treatment
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.EMERALD_CATALOG = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const STORE_INFO = {
    name: 'Emerald Solutions',
    phoneDisplay: '09013834725',
    whatsappNumber: '2349013834725',
    email: 'olaoyedamilola2040@gmail.com',
    address: 'Barracks Junction, Ilese, Ijebu, Ogun State',
    hours: 'Mon – Sat, 8:00 AM – 6:00 PM',
    contactName: 'Olaoye Damilola',
    freeDeliveryThreshold: 150000,
    standardDeliveryFee: 4500,
  };

  const CATEGORIES = [
    { id: 'all', label: 'All Products' },
    { id: 'pumps', label: 'Pumps & Boosters' },
    { id: 'filters', label: 'Water Filters' },
    { id: 'control', label: 'Control & Safety' },
    { id: 'treatment', label: 'Testing & Treatment' },
  ];

  const PRODUCTS = [
    {
      id: 'pumping-machine-copper-aluminum',
      sku: 'ES-PMP-101',
      name: 'Surface Pumping Machine (Copper & Aluminum)',
      category: 'pumps',
      categoryLabel: 'Pumps & Boosters',
      price: 62000,
      stockStatus: 'In Stock',
      featuredOrder: 1,
      image: 'src/assets/images/surface_pumping_machine_1797180090605.jpg',
      shortSpec: '0.5–1.0 HP surface water pump in Pure Copper or Aluminum winding',
      description:
        'Heavy-duty domestic surface peripheral water pumping machine built for overhead tank filling and household water transfer. Choose 100% pure copper winding for long continuous duty under fluctuating power or economical aluminum winding for light-duty use.',
      specs: [
        'Available in 100% Pure Copper coil or Aluminum winding options',
        'Anti-lock brass impeller with finned heat-dissipating casing',
        'Thermal overload protector built into stator motor',
        'Standard 1-inch inlet and outlet threaded brass ports',
      ],
      variants: [
        { label: '0.5 HP Pure Copper', price: 72000 },
        { label: '1.0 HP Pure Copper', price: 105000 },
        { label: '0.5 HP Aluminum Winding', price: 62000 },
        { label: '1.0 HP Aluminum Winding', price: 84000 },
      ],
    },
    {
      id: 'automatic-booster-pump',
      sku: 'ES-PMP-102',
      name: 'Automatic Domestic Booster Pump',
      category: 'pumps',
      categoryLabel: 'Pumps & Boosters',
      price: 82000,
      stockStatus: 'In Stock',
      featuredOrder: 2,
      image: 'assets/images/booster-pump-with-controller.jpg',
      shortSpec: 'Auto pressure switch for strong upstairs shower & tap flow',
      description:
        'Electric household booster pump factory-paired with an electronic automatic pressure controller. Starts instantly when any tap or shower opens and shuts off cleanly on zero flow or dry-run.',
      specs: [
        'Restores steady pressure to upstairs bathrooms & water heaters',
        'Built-in electronic dry-run protection prevents burnout',
        'Heavy-duty copper coil motor with thermal overload cutoff',
        'Standard 1-inch inlet and outlet plumbing connections',
      ],
      variants: [
        { label: '0.5 HP Home Booster', price: 82000 },
        { label: '1.0 HP Duplex Booster', price: 108000 },
      ],
    },
    {
      id: 'high-head-pressure-pump',
      sku: 'ES-PMP-103',
      name: 'Automatic High-Head Pressure Pump',
      category: 'pumps',
      categoryLabel: 'Pumps & Boosters',
      price: 128000,
      stockStatus: 'In Stock',
      featuredOrder: 3,
      image: 'src/assets/images/high_pressure_pump_1797180090206.jpg',
      shortSpec: 'Stainless head, 24L pressure tank & analog BAR gauge for multi-storey pressure',
      description:
        'Self-priming stainless-steel jet pressure pump mounted on a pre-charged horizontal pressure vessel with a 5-way brass manifold and BAR gauge. Delivers smooth, surge-free line pressure across duplexes and multi-flat estates.',
      specs: [
        'Corrosion-proof 304 stainless steel centrifugal pump head',
        '24L diaphragm pressure tank cuts rapid pump start/stop cycles',
        'Includes analog BAR pressure gauge & pre-calibrated switch',
        '100% pure copper winding rated for continuous residential duty',
      ],
      variants: [
        { label: '1.0 HP Stainless + Tank', price: 128000 },
        { label: '1.5 HP Heavy Duty + Tank', price: 164000 },
      ],
    },
    {
      id: 'submersible-pump-set',
      sku: 'ES-PMP-104',
      name: 'Stainless Submersible Pumping Machine',
      category: 'pumps',
      categoryLabel: 'Pumps & Boosters',
      price: 135000,
      stockStatus: 'In Stock',
      featuredOrder: 4,
      image: 'assets/images/submersible-pump-control-set.jpg',
      shortSpec: 'Pure copper multi-stage submersible pump with starter box & cable',
      description:
        'Multi-stage corrosion-resistant stainless steel submersible pumping machine engineered for deep high-head water delivery. Supplied complete with matching capacitor starter control box and waterproof flat cable.',
      specs: [
        '100% pure copper motor winding for continuous underwater duty',
        'Stainless steel pump casing & sand-resistant impellers',
        'Includes matching IP55 capacitor starter control box',
        'Available in 1.0 HP, 1.5 HP, and 2.0 HP ratings',
      ],
      variants: [
        { label: '1.0 HP Complete Set', price: 135000 },
        { label: '1.5 HP Complete Set', price: 168000 },
        { label: '2.0 HP Complete Set', price: 215000 },
      ],
    },
    {
      id: 'so-safe-single-filter',
      sku: 'ES-FLT-201',
      name: 'Single Water Filter (So-Safe 10")',
      category: 'filters',
      categoryLabel: 'Water Filters',
      price: 38500,
      stockStatus: 'In Stock',
      featuredOrder: 5,
      image: 'assets/images/so-safe-single-water-filter.jpg',
      shortSpec: 'Transparent 10" single housing, gooseneck tap & sediment core',
      description:
        'Original So-Safe single inline countertop water filter with transparent food-grade housing so you can monitor cartridge condition at a glance. Connects directly to kitchen faucets for clean drinking water.',
      specs: [
        'Includes clear 10-inch housing, spanner wrench & diverter valve',
        'Removes rust, sand silt, clay sediment, and suspended dirt',
        'Easy tool-free installation onto standard kitchen taps',
        'Compatible with all universal 10-inch string, sediment & carbon refills',
      ],
      variants: [
        { label: 'Single Filter + 1 Core', price: 38500 },
        { label: 'Single Filter + 3 Refills', price: 49500 },
      ],
    },
    {
      id: 'big-blue-filter-housing',
      sku: 'ES-FLT-202',
      name: 'Big Blue Filter Housing (10" & 20")',
      category: 'filters',
      categoryLabel: 'Water Filters',
      price: 42000,
      stockStatus: 'In Stock',
      featuredOrder: 6,
      image: 'src/assets/images/big_blue_filter_housing_1797180085902.jpg',
      shortSpec: 'Heavy-duty jumbo 4.5" whole-house filter shell with bracket & wrench',
      description:
        'Reinforced polypropylene Big Blue jumbo filter housing designed for high-flow whole-house and commercial pre-filtration. Features a top pressure-relief button, 1-inch high-flow ports, steel wall bracket, and opening spanner.',
      specs: [
        'Heavy-duty thick-wall sump rated up to 100 PSI (6.9 BAR)',
        '1-inch threaded inlet/outlet ports prevent pressure drop',
        'Built-in red pressure-relief button simplifies cartridge swaps',
        'Supplied with steel mounting bracket, screws & spanner wrench',
      ],
      variants: [
        { label: '10-Inch Big Blue (10"×4.5")', price: 42000 },
        { label: '20-Inch Big Blue (20"×4.5")', price: 65000 },
      ],
    },
    {
      id: 'string-sediment-cartridges',
      sku: 'ES-FLT-203',
      name: 'String, Sediment & Carbon Cartridges (10" & 20")',
      category: 'filters',
      categoryLabel: 'Water Filters',
      price: 9500,
      stockStatus: 'In Stock',
      featuredOrder: 7,
      image: 'assets/images/filter-cartridge-refill-set.jpg',
      shortSpec: '10-inch & 20-inch string-wound, spun PPF sediment & carbon cable/block refills',
      description:
        'Universal replacement filtration cartridges available in standard 10-inch and jumbo 20-inch lengths. Combines tightly wound polypropylene string-wound (cable-wound) sediment cores, 5-micron spun PPF cotton, and activated carbon blocks.',
      specs: [
        'Available in standard 10-inch and jumbo 20-inch Big Blue sizes',
        'String-wound & 5-micron spun sediment traps rust, clay & fine sand',
        'GAC & CTO carbon stages remove chlorine taste and odor',
        'Fits So-Safe, Big Blue, and all universal 10" & 20" housings',
      ],
      variants: [
        { label: '10" String & Sediment (4-Pack)', price: 9500 },
        { label: '10" 4-Stage Complete Pack', price: 16500 },
        { label: '20" Jumbo Big Blue Set (3-Pack)', price: 28500 },
      ],
    },
    {
      id: 'ceramic-water-purifier',
      sku: 'ES-FLT-204',
      name: 'Ceramic Water Purifier System',
      category: 'filters',
      categoryLabel: 'Water Filters',
      price: 46500,
      stockStatus: 'In Stock',
      featuredOrder: 8,
      image: 'src/assets/images/ceramic_water_purifier_1797180088001.jpg',
      shortSpec: '0.2-micron washable diatomaceous ceramic dome purifier & stainless body',
      description:
        'High-precision countertop ceramic water purifier using a washable micro-porous ceramic dome candle to block 99.9% of fine sediment, cysts, and waterborne bacteria without requiring electricity.',
      specs: [
        '0.2–0.5 micron micro-porous diatomaceous ceramic candle element',
        'Scrubbable, reusable ceramic core extends lifespan up to 12 months',
        'Brushed 304 stainless steel housing with chrome gooseneck spout',
        'Zero electricity needed — ideal for kitchens and offices',
      ],
      variants: [
        { label: 'Stainless Purifier + Candle', price: 46500 },
        { label: 'Spare Ceramic Candle (2-Pack)', price: 14500 },
      ],
    },
    {
      id: 'faucet-mount-purifier',
      sku: 'ES-FLT-205',
      name: 'Tap / Faucet Water Purifier',
      category: 'filters',
      categoryLabel: 'Water Filters',
      price: 14000,
      stockStatus: 'In Stock',
      featuredOrder: 9,
      image: 'assets/images/faucet-water-purifier.jpg',
      shortSpec: 'Clamps onto kitchen tap with washable ceramic composite core',
      description:
        'Compact multi-stage tap and faucet water purifier that clamps directly onto kitchen spouts in seconds. Features a smooth lever switch between raw tap water for washing and filtered stream for cooking or drinking.',
      specs: [
        'Washable ceramic & activated carbon composite cartridge',
        'Quick side lever switches raw tap vs. purified water',
        'Includes multi-size faucet adapters for common kitchen taps',
        'Compact footprint ideal for apartments and small kitchens',
      ],
      variants: [
        { label: 'Purifier + 1 Ceramic Core', price: 14000 },
        { label: 'Purifier + 3 Spare Cores', price: 21500 },
      ],
    },
    {
      id: 'automatic-pressure-controller',
      sku: 'ES-CTL-301',
      name: 'Automatic Pump Control Switch',
      category: 'control',
      categoryLabel: 'Control & Safety',
      price: 26500,
      stockStatus: 'In Stock',
      featuredOrder: 10,
      image: 'assets/images/automatic-pump-pressure-controller.jpg',
      shortSpec: 'Auto start/stop electronic pump controller with dry-run cutoff',
      description:
        'Electronic automatic pump control switch that replaces bulky pressure tanks and mechanical switches. Maintains steady line pressure when taps open and stops your pump automatically if water supply runs dry.',
      specs: [
        'Automatic dry-run cutoff prevents motor overheating',
        'Built-in pressure gauge and clear LED status indicators',
        'Standard 1-inch BSP male threaded inlet and outlet',
        'Rated up to 1.1 kW (1.5 HP) surface and booster pumps',
      ],
      variants: [
        { label: 'Standard 1.1kW Control', price: 26500 },
        { label: 'Heavy-Duty 2.2kW Control', price: 34000 },
      ],
    },
    {
      id: 'pump-control-box',
      sku: 'ES-CTL-302',
      name: 'Submersible Pump Control Box',
      category: 'control',
      categoryLabel: 'Control & Safety',
      price: 21500,
      stockStatus: 'In Stock',
      featuredOrder: 11,
      image: 'src/assets/images/pump_control_box_1797180091293.jpg',
      shortSpec: 'IP55 wall-mount capacitor starter box with thermal overload breaker',
      description:
        'Heavy-duty IP55 weather-resistant submersible pump control box housing high-grade starting/running capacitors, illuminated power switch, and manual-reset thermal overload protector to prevent underground motor burnouts.',
      specs: [
        'Heavy-duty start/run capacitor matched to 0.75–2.0 HP motors',
        'Built-in thermal overload button trips on locked-rotor current',
        'Illuminated green power rocker switch & waterproof cable glands',
        'Clean DIN terminal strip for safe electrician installation',
      ],
      variants: [
        { label: '1.0 HP Control Box (35µF)', price: 21500 },
        { label: '1.5 HP Control Box (45µF)', price: 26500 },
        { label: '2.0 HP Control Box (60µF)', price: 32500 },
      ],
    },
    {
      id: 'digital-voltage-protector',
      sku: 'ES-CTL-303',
      name: 'Digital Voltage Protector (DIN Rail)',
      category: 'control',
      categoryLabel: 'Control & Safety',
      price: 18500,
      stockStatus: 'In Stock',
      featuredOrder: 12,
      image: 'assets/images/digital-voltage-current-protector.jpg',
      shortSpec: '220V LED monitor with auto high/low voltage & over-current cutoff',
      description:
        'Microprocessor-controlled digital voltage and amperage relay built to protect pump motors from Nigerian grid fluctuations. Cuts power instantly during under-voltage or over-voltage spikes and auto-reconnects safely.',
      specs: [
        'Real-time dual LED readout for line voltage (V) and current (A)',
        'Configurable over-voltage, under-voltage, and over-current limits',
        'Adjustable auto-reconnect delay protects pump compressors',
        'Standard 35mm DIN rail mount for pump control panels',
      ],
      variants: [
        { label: '40A Single-Phase (220V)', price: 18500 },
        { label: '63A Heavy-Duty (220V)', price: 23000 },
      ],
    },
    {
      id: 'pump-surge-protector',
      sku: 'ES-CTL-304',
      name: '30A Heavy-Duty Pump Surge Protector',
      category: 'control',
      categoryLabel: 'Control & Safety',
      price: 16500,
      stockStatus: 'In Stock',
      featuredOrder: 13,
      image: 'assets/images/pump-surge-protector.svg',
      shortSpec: 'Wall-mount 30A AVS lightning spike guard & 180s reconnect delay',
      description:
        'Dedicated 30-Amp automatic voltage switchguard (AVS) and lightning surge protector tailored for water pumping machines and pressure boosters. Absorbs high-energy grid spikes and enforces a safe reconnect delay after power restoration.',
      specs: [
        '30A heavy-duty relay handles up to 2.5 HP pumping machines',
        '180-second start delay prevents rapid-cycling motor damage',
        'Instant spike & lightning surge suppression with LED status panel',
        'Flame-retardant wall-mount enclosure with reset switch',
      ],
      variants: [
        { label: '30A Single-Phase Guard', price: 16500 },
        { label: '30A Guard + Weather Box', price: 21000 },
      ],
    },
    {
      id: 'tank-float-switch',
      sku: 'ES-CTL-305',
      name: 'Water Tank Float Switch',
      category: 'control',
      categoryLabel: 'Control & Safety',
      price: 9500,
      stockStatus: 'In Stock',
      featuredOrder: 14,
      image: 'assets/images/water-tank-float-switch.jpg',
      shortSpec: 'Waterproof cable float switch stops tank overflow & pump dry-run',
      description:
        'Heavy-duty dual-action cable float switch for overhead water tanks and underground sumps. Automatically turns your pump on when tank levels drop and cuts off when full to prevent water wastage.',
      specs: [
        'Supports both tank-fill (overflow cutoff) and sump-empty wiring',
        'Corrosion-proof sealed polypropylene float housing',
        'Includes counterweight for precise water level calibration',
        'Available in 3-meter and 5-meter waterproof rubber cable',
      ],
      variants: [
        { label: '3m Waterproof Cable', price: 9500 },
        { label: '5m Waterproof Cable', price: 12500 },
      ],
    },
    {
      id: 'inline-chlorine-feeder',
      sku: 'ES-TRT-401',
      name: 'Automatic Inline Chlorine Feeder',
      category: 'treatment',
      categoryLabel: 'Testing & Treatment',
      price: 34500,
      stockStatus: 'In Stock',
      featuredOrder: 15,
      image: 'src/assets/images/inline_chlorine_feeder_1797180088786.jpg',
      shortSpec: 'Adjustable inline tablet doser with flow dial & viewing window',
      description:
        'Automatic inline chlorine tablet feeder installed directly on tank fill pipelines to deliver consistent, measured disinfection without manual bucket mixing. Features a calibrated flow regulator dial and corrosion-proof threaded lid.',
      specs: [
        '10-step calibrated flow dial controls exact chlorine dosing PPM',
        'Clear tablet level window shows when refills are due',
        'Chemical-resistant heavy polymer body with 1" union fittings',
        'Ideal for estates, schools, hotels, and overhead storage tanks',
      ],
      variants: [
        { label: 'Standard 1" Inline Feeder', price: 34500 },
        { label: 'Feeder + 50 Chlorine Tabs', price: 44500 },
      ],
    },
    {
      id: 'chlorine-treatment-tablets',
      sku: 'ES-TRT-402',
      name: 'Chlorine Tablets (Tank & Bulk Disinfection)',
      category: 'treatment',
      categoryLabel: 'Testing & Treatment',
      price: 12000,
      stockStatus: 'In Stock',
      featuredOrder: 16,
      image: 'assets/images/chlorine-treatment-tablets.jpg',
      shortSpec: 'Slow-dissolving 200g & multi-action chlorine tablets for water tanks',
      description:
        'High-strength slow-dissolving chlorine disinfection tablets formulated for inline chlorine feeders, overhead water tanks, and reservoirs to eliminate bacteria, algae, and tank biofilm.',
      specs: [
        'Eliminates waterborne bacteria, algae, and storage tank slime',
        'Compatible with automatic inline chlorine feeders and floaters',
        'Measured dosing for 1,000L to 10,000L overhead storage tanks',
        'Moisture-sealed screw-lid drum preserves long shelf life',
      ],
      variants: [
        { label: '50-Tablet Container', price: 12000 },
        { label: '100-Tablet Bulk Drum', price: 21500 },
      ],
    },
    {
      id: 'household-chlorine-tablets',
      sku: 'ES-TRT-403',
      name: 'Household Chlorine Tablets (Drinking Water)',
      category: 'treatment',
      categoryLabel: 'Testing & Treatment',
      price: 5500,
      stockStatus: 'In Stock',
      featuredOrder: 17,
      image: 'assets/images/household-chlorine-tablets.svg',
      shortSpec: 'Fast-dissolving 67mg NaDCC effervescent tablets for home drinking water',
      description:
        'Safe, pre-measured household drinking-water purification tablets (NaDCC 67mg) designed for everyday domestic jerrycans, kitchen dispensers, and small storage drums. Dissolves cleanly in minutes with zero gritty residue.',
      specs: [
        'Each 67mg effervescent tablet treats 20–25 liters of drinking water',
        'WHO-aligned NaDCC formula neutralizes harmful microbes safely',
        'Sealed moisture-proof bottle + travel blister strip included',
        'Safe for daily household cooking, bathing, and emergency use',
      ],
      variants: [
        { label: '100-Tablet Family Bottle', price: 5500 },
        { label: '300-Tablet Value Pack', price: 14500 },
      ],
    },
    {
      id: 'digital-tds-tester',
      sku: 'ES-TRT-404',
      name: 'TDS Water Quality Tester',
      category: 'treatment',
      categoryLabel: 'Testing & Treatment',
      price: 8500,
      stockStatus: 'In Stock',
      featuredOrder: 18,
      image: 'assets/images/digital-tds-water-tester.jpg',
      shortSpec: 'Instant PPM dissolved solids & temperature meter for tap water',
      description:
        'Pocket handheld digital TDS water quality tester for checking total dissolved solids (PPM) and temperature of tap, storage tank, and filtered drinking water. Ideal for verifying when your filter cartridges need replacement.',
      specs: [
        'Fast calibrated LCD readout (0–9990 PPM range)',
        'Hold function locks readings for easy inspection',
        'Auto power-off preserves battery life',
        'Includes protective carry sleeve',
      ],
      variants: [
        { label: 'Standard TDS & Temp Meter', price: 8500 },
        { label: 'TDS + pH Dual Test Kit', price: 18500 },
      ],
    },
  ];

  const WHATSAPP_DESKS = [
    {
      id: 'checkout-orders',
      title: 'Orders & Delivery',
      tag: 'Sales',
      hours: 'Mon – Sat',
      description: 'Check stock, confirm bank transfer details, or arrange delivery across Ogun and Lagos.',
      ctaLabel: 'Message Sales',
      prefill: 'Hello Emerald Solutions, I want to confirm an order and delivery.',
    },
    {
      id: 'pump-sizing',
      title: 'Help Picking a Pump',
      tag: 'Pumps',
      hours: 'Copper & Aluminum',
      description: 'Not sure whether to buy 0.5 HP or 1.0 HP, copper or aluminum, or a booster pump? Ask us directly.',
      ctaLabel: 'Ask About Pumps',
      prefill: 'Hello Emerald Solutions, please help me pick the right water pump or booster for my house.',
    },
    {
      id: 'filters-cartridges',
      title: 'Filters & Replacement Cartridges',
      tag: 'Water Filters',
      hours: '10" & 20" Sizes',
      description: 'Send a photo of your filter housing or ask about Big Blue, ceramic, tap filters, and refills.',
      ctaLabel: 'Ask About Filters',
      prefill: 'Hello Emerald Solutions, I need help picking a water filter or replacement cartridges.',
    },
    {
      id: 'voltage-controls',
      title: 'Control Boxes & Protectors',
      tag: 'Pump Safety',
      hours: 'Switches & Guards',
      description: 'Ask about pump control boxes, automatic switches, voltage protectors, surge guards, and float switches.',
      ctaLabel: 'Ask About Controls',
      prefill: 'Hello Emerald Solutions, I need a control box, voltage protector, surge guard, or float switch.',
    },
    {
      id: 'wholesale-bulk',
      title: 'Plumbers & Bulk Orders',
      tag: 'Wholesale',
      hours: 'Carton Prices',
      description: 'Buying in bulk for a project or estate? Message us for wholesale prices on pumps, filters, and tablets.',
      ctaLabel: 'Ask for Bulk Price',
      prefill: 'Hello Emerald Solutions, I want wholesale pricing for bulk water pumps, filters, or accessories.',
    },
  ];

  const TESTIMONIALS = [
    {
      id: 'rev-funke-ijebu-ode',
      name: 'Mrs. Funke Adeyemi',
      initials: 'FA',
      roleType: 'homeowner',
      roleLabel: 'Homeowner',
      location: 'GRA, Ijebu-Ode',
      productBought: 'Big Blue 20" Filter + Carbon Core',
      rating: 5,
      quote:
        'The rusty tank smell in our bathrooms cleared out the same evening we fitted the 20-inch Big Blue housing. Pickup at Barracks Junction took less than ten minutes.',
    },
    {
      id: 'rev-wale-sagamu',
      name: 'Wale Adebayo',
      initials: 'WA',
      roleType: 'plumber',
      roleLabel: 'Estate Plumber',
      location: 'Sagamu, Ogun State',
      productBought: '1.0 HP Pure Copper Pumps & Float Switches',
      rating: 5,
      quote:
        'When I install pumps for estates around Sagamu, I cannot afford callbacks. Their copper winding coils hold up under low voltage, and the float switches never stick.',
    },
    {
      id: 'rev-tunde-abeokuta',
      name: 'Engr. Tunde Bakare',
      initials: 'TB',
      roleType: 'homeowner',
      roleLabel: 'Homeowner',
      location: 'Kuto, Abeokuta',
      productBought: '0.5 HP Pure Copper Pump + Voltage Protector',
      rating: 5,
      quote:
        'After power surge burnt two cheaper pumps for us last year, Emerald Solutions paired a pure copper pump with their digital voltage guard. Ten months on, zero issues.',
    },
    {
      id: 'rev-segun-mowe',
      name: 'Segun Olatunji',
      initials: 'SO',
      roleType: 'plumber',
      roleLabel: 'Lead Facility Plumber',
      location: 'Mowe / Ibafo Axis',
      productBought: 'Automatic Pump Controls & Booster Pumps',
      rating: 5,
      quote:
        'Most shops push whatever control box is on the shelf. Here they confirm pipe size and head pressure on WhatsApp before sending dispatch, so every booster fits cleanly.',
    },
    {
      id: 'rev-bimpe-ilese',
      name: 'Bimpe Ogunleye',
      initials: 'BO',
      roleType: 'homeowner',
      roleLabel: 'Homeowner',
      location: 'Ilese, Ogun State',
      productBought: 'Ceramic Water Purifier + TDS Tester',
      rating: 5,
      quote:
        'They let me test our borehole water on the spot and showed me how to wash the ceramic dome instead of buying sachet water every week. Honest shop advice.',
    },
    {
      id: 'rev-kazeem-ijebu-igbo',
      name: 'Kazeem Lawal',
      initials: 'KL',
      roleType: 'plumber',
      roleLabel: 'Plumbing Contractor',
      location: 'Ijebu-Igbo & Oru',
      productBought: 'Chlorine Feeders, Tablets & 20" Cartridges',
      rating: 5,
      quote:
        'My steady counter for wholesale filter refills and inline chlorine feeders across six duplex sites. Stock is original and pricing stays fair when buying in bulk.',
    },
  ];

  return {
    STORE_INFO,
    CATEGORIES,
    PRODUCTS,
    WHATSAPP_DESKS,
    TESTIMONIALS,
  };
});
