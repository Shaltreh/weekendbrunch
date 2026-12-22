export const categories = {
  waffles: 'Waffles', desi: 'Desi Breakfast', south: 'South Indian', pizza: 'Pizza', pasta: 'Pasta',
  healthy: 'Healthy Bites', pancakes: 'Pancakes', sandwiches: 'Sandwiches',
};
export type Category = keyof typeof categories;
export const homeCategories = [
  ['waffles','Waffles','Golden and crisp'],['desi','Desi Breakfast','Comfort, home-style'],
  ['south','South Indian','From the tawa'],['pizza-pasta','Pizza & Pasta','Café favourites'],
  ['healthy','Healthy Bites','Light and lovely'],['pancakes','Pancakes','Soft and fluffy'],
] as const;
export const image = (key: string) => '/images/' + (key === 'pizza-pasta' ? 'pizza' : key) + '.jpg';
export type Option = { id: string; label: string; price: number };
const option = (id: string,label: string,price: number): Option => ({id,label,price});
const sweet = [option('chocolate','Extra chocolate',30),option('maple','Maple syrup',35),option('fruit','Fresh fruit',45),option('nutella','Extra Nutella',50)];
const paratha = [option('butter','Extra butter',15),option('curd','Curd',25),option('pickle','Pickle',10)];
export type Food = {id: string; category: Category; name: string; description: string; price: number; vegetarian: boolean; allergens: string; portion: string; popular: boolean; special: boolean; available: boolean; image: string; options: Option[]; spice: boolean};
type Row = [string,number,string,('popular'|'special')?,boolean?];
function group(category: Category, portion: string, allergens: string, options: Option[], rows: Row[]): Food[] {
  return rows.map(([name,price,description,feature,vegetarian = true]) => ({
    id:name.toLowerCase().replaceAll(' ','-'),category,name,price,description,portion,
    allergens: vegetarian ? allergens : allergens + ', egg', vegetarian, image:image(category),options,
    popular:feature==='popular',special:feature==='special',available:true,spice:category==='pasta',
  }));
}
export const menu = [
  ...group('waffles','1 waffle','Wheat, milk',sweet,[
    ['Classic Belgian Waffle',179,'Golden edges, a tender middle and a dusting of icing sugar.','popular'],
    ['Chocolate Waffle',209,'A cocoa waffle finished with warm chocolate sauce.'],
    ['Nutella Waffle',249,'Toasted waffle spread with chocolate-hazelnut cream.'],
    ['Banana Honey Waffle',219,'Sliced banana and a drizzle of floral honey.'],
    ['Strawberry Waffle',259,'Fresh strawberries over a crisp Belgian waffle.','special'],
  ]),
  ...group('pancakes','Stack of 3','Wheat, milk',sweet,[
    ['Classic Pancakes',169,'Fluffy buttermilk pancakes with butter and syrup.','popular',false],
    ['Chocolate Pancakes',209,'Soft cocoa pancakes with melted chocolate.',undefined,false],
    ['Banana Pancakes',199,'Ripe banana folded into a light pancake batter.'],
    ['Blueberry Pancakes',239,'Fluffy pancakes studded with juicy blueberries.','special',false],
    ['Honey Butter Pancakes',199,'Warm pancakes brushed with whipped honey butter.',undefined,false],
  ]),
  ...group('desi','2 pieces','Wheat, milk',paratha,[
    ['Aloo Paratha',139,'Tawa-toasted flatbread filled with spiced potatoes.','popular'],
    ['Paneer Paratha',169,'Soft paneer, coriander and spices in a buttery flatbread.'],
    ['Gobi Paratha',149,'Grated cauliflower seasoned with green chilli and cumin.'],
    ['Mix Veg Paratha',159,'A tawa paratha stuffed with seasonal vegetables.'],
  ]),
  ...group('desi','3 puris','Wheat',[],[['Aloo Puri',159,'Puffed puris with a comforting potato curry.','special']]),
  ...group('south','1 piece','Ask the kitchen',[],[
    ['Plain Dosa',119,'A thin, crisp dosa with chutney and sambar.'],
    ['Masala Dosa',159,'Golden dosa folded around a gently spiced potato filling.','popular'],
    ['Rava Dosa',169,'Lacy semolina dosa with a crisp finish.'],
    ['Plain Uttapam',129,'Thick, soft rice-and-lentil pancake with coconut chutney.'],
    ['Onion Uttapam',149,'A pillowy uttapam topped with griddled onions.'],
    ['Mixed Vegetable Uttapam',169,'Carrot, capsicum and onion pressed into a thick uttapam.','special'],
  ]),
  ...group('south','3 pieces','Ask the kitchen',[],[['Idli',109,'Steamed rice cakes with coconut chutney and sambar.']]),
  ...group('healthy','1 serving','Ask the kitchen',[],[
    ['Besan Chilla',129,'Savoury gram flour pancakes with coriander and onions.','popular'],
    ['Oats Chilla',149,'Griddled oat pancakes with chopped seasonal vegetables.'],
    ['Suji Chilla',129,'Golden semolina pancakes with peppers and herbs.'],
    ['Vegetable Poha',119,'Fluffy flattened rice with turmeric, peas, peanuts and lemon.','special'],
    ['Masala Poha',129,'Lemon-bright poha with mustard seeds, curry leaves and peanuts.'],
    ['Vegetable Upma',129,'Soft semolina tempered with vegetables and curry leaves.'],
  ]),
  ...group('pasta','1 bowl','Wheat, milk', [option('cheese','Extra cheese',45),option('veg','Additional vegetables',40)],[
    ['White Sauce Pasta',239,'Penne tossed in a creamy garlic and herb sauce.','popular'],
    ['Red Sauce Pasta',219,'Pasta in a slow-simmered tomato and basil sauce.'],
    ['Pink Sauce Pasta',249,'Tomato and cream folded together with tender penne.','special'],
    ['Cheese Pasta',259,'Penne coated in a silky, rich cheese sauce.'],
  ]),
  ...group('pizza','8-inch pizza','Wheat, milk',[option('cheese','Extra cheese',50),option('toppings','Extra vegetable toppings',45)],[
    ['Margherita Pizza',249,'Tomato, mozzarella and basil on a golden crust.','popular'],
    ['Farmhouse Pizza',299,'Mushrooms, capsicum and onions over melted mozzarella.'],
    ['Paneer Pizza',319,'Spiced paneer, peppers and a golden cheese topping.','special'],
    ['Corn and Cheese Pizza',279,'Sweet corn kernels under a layer of melted cheese.'],
  ]),
  ...group('sandwiches','2 halves','Wheat, milk',[],[
    ['Vegetable Grilled Sandwich',149,'Crunchy vegetables and chutney tucked into grilled bread.','popular'],
    ['Cheese Sandwich',159,'Buttery grilled bread filled with melted cheese.'],
    ['Paneer Sandwich',179,'Spiced paneer and peppers in a toasted sandwich.'],
    ['Corn and Cheese Sandwich',169,'Sweet corn stirred into a warm cheese filling.'],
    ['Bombay Sandwich',159,'Potato, beetroot, cucumber and bright green chutney.','special'],
  ]),
].map(food => ({
  ...food,
  allergens: food.name === 'Nutella Waffle' ? food.allergens + ', hazelnuts'
    : food.name.includes('Poha') ? 'Peanuts'
    : food.name === 'Rava Dosa' || food.name === 'Suji Chilla' || food.name === 'Vegetable Upma' ? 'Wheat'
    : food.allergens,
}));
export type Filters = {category:string;query:string;vegetarian:boolean;popular:boolean;special:boolean;sort:string};
export function filterMenu(foods: Food[], filters: Filters) {
  const query = filters.query.trim().toLowerCase();
  const matches = foods.filter(food => food.available
    && (filters.category === 'all' || food.category === filters.category || (filters.category === 'pizza-pasta' && ['pizza','pasta'].includes(food.category)))
    && (food.name + ' ' + food.description).toLowerCase().includes(query)
    && (!filters.vegetarian || food.vegetarian) && (!filters.popular || food.popular) && (!filters.special || food.special));
  if (filters.sort === 'low') matches.sort((a,b)=>a.price-b.price);
  if (filters.sort === 'high') matches.sort((a,b)=>b.price-a.price);
  return matches;
}
