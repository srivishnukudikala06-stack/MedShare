export const supportedLocations = [
  { key: 'palvancha', name: 'Palvancha', aliases: ['palvancha telangana', 'bhadradri kothagudem'] },
];

const commonInventory = [
  { name: 'Paracetamol', strength: '500 mg', price: 28, quantity: 46 },
  { name: 'Cetirizine', strength: '10 mg', price: 35, quantity: 24 },
  { name: 'Azithromycin', strength: '500 mg', price: 92, quantity: 12 },
  { name: 'Dolo 650', strength: '650 mg', price: 32, quantity: 38 },
  { name: 'ORS', strength: '21.8 g sachet', price: 22, quantity: 31 },
];

function createInventory(stockOffset, priceOffset) {
  return commonInventory.map((medicine, index) => ({
    ...medicine,
    quantity: Math.max(0, medicine.quantity + stockOffset - (index % 2 ? 4 : 0)),
    price: medicine.price + priceOffset + (index % 2 ? 2 : 0),
  }));
}

const shops = [
  { id: 'sri-sai-pharma', name: 'Sri Sai Pharma', distance: 0.7, address: 'Main Road, Palvancha, Telangana', priceOffset: 0, stockOffset: 0, deliveryTime: '15-25 min', rating: '4.9', reviews: 214, isOpen: true },
  { id: 'apollo-palvancha', name: 'Apollo Pharmacy', distance: 1.1, address: 'Bus Stand Road, Palvancha, Telangana', priceOffset: 8, stockOffset: 3, deliveryTime: '20-30 min', rating: '4.8', reviews: 187, isOpen: true },
  { id: 'medplus-palvancha', name: 'MedPlus Pharmacy', distance: 1.8, address: 'Market Street, Palvancha, Telangana', priceOffset: 5, stockOffset: -8, deliveryTime: '20-35 min', rating: '4.8', reviews: 163, isOpen: true },
  { id: 'lifecare-palvancha', name: 'LifeCare Medicals', distance: 2.6, address: 'Kothagudem Road, Palvancha, Telangana', priceOffset: -2, stockOffset: 2, deliveryTime: '25-35 min', rating: '4.7', reviews: 142, isOpen: true },
  { id: 'sai-krupa-medicals', name: 'Sai Krupa Medicals', distance: 3.4, address: 'Old Market Area, Palvancha, Telangana', priceOffset: -4, stockOffset: -12, deliveryTime: '30-40 min', rating: '4.7', reviews: 126, isOpen: true },
  { id: 'jan-aushadhi', name: 'Jan Aushadhi Kendra', distance: 4.2, address: 'Government Hospital Road, Palvancha, Telangana', priceOffset: -10, stockOffset: -6, deliveryTime: '30-45 min', rating: '4.9', reviews: 231, isOpen: true },
  { id: 'sri-lakshmi-medicals', name: 'Sri Lakshmi Medicals', distance: 5.1, address: 'Sujathanagar Junction, Palvancha, Telangana', priceOffset: 3, stockOffset: 1, deliveryTime: '35-45 min', rating: '4.6', reviews: 98, isOpen: true },
  { id: 'health-first-pharmacy', name: 'Health First Pharmacy', distance: 6.3, address: 'Industrial Area Road, Palvancha, Telangana', priceOffset: 1, stockOffset: -15, deliveryTime: '40-50 min', rating: '4.6', reviews: 87, isOpen: false },
  { id: 'navya-medicals', name: 'Navya Medicals', distance: 7.2, address: 'New Colony, Palvancha, Telangana', priceOffset: -3, stockOffset: -3, deliveryTime: '40-55 min', rating: '4.8', reviews: 154, isOpen: true },
  { id: 'city-care-drugstore', name: 'City Care Drugstore', distance: 9.1, address: 'Bhadradri Road, Palvancha, Telangana', priceOffset: 6, stockOffset: 4, deliveryTime: '50-60 min', rating: '4.5', reviews: 73, isOpen: false },
];

export const pharmacies = shops.map((shop) => {
  const inventory = createInventory(shop.stockOffset, shop.priceOffset);
  const paracetamol = inventory.find((medicine) => medicine.name === 'Paracetamol');

  return {
    ...shop,
    cityKey: 'palvancha',
    distanceKm: shop.distance,
    stockStatus: paracetamol.quantity > 0 ? 'In stock' : 'Out of stock',
    verified: true,
    price: paracetamol.price,
    medicines: inventory.map((medicine) => medicine.name.toLowerCase()),
    inventory,
  };
});
