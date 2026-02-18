using {my.nursery as my} from '../db/schema';

service NurseryService {

  //  entity User as projection on my.User{
  //     * // Means Including all except Password
  //  }excluding {password};
  //  entity Plant as projection on my.Plant;

  entity Users       as projection on my.Users;
  entity Images      as projection on my.Images;
  entity Categories  as projection on my.Categories;
  entity Plants      as projection on my.Plants;
  entity Roles       as projection on my.Roles;
  entity UserRoles   as projection on my.UserRoles;


  @cds.redirection.target
  entity Orders      as projection on my.UserOrders.Orders;

  // exposing Entity orderItems to Order_Items
  entity Order_Items as projection on my.UserOrders.orderItems;

  // Views
  // view GetRevenue(status: String) as
  //   select from my.UserOrders.Orders {
  //     key 'Total'           as ID    : String,
  //         sum(totalRevenue) as total : Decimal(15, 2)
  //   }
  //   where
  //     orderStatus = :status;


  // Action  for Post
  action   userVerification(email: String, password: String) returns String;

  //function  for GET
  function getPlantsByCategory(categoryName: String)         returns array of Plants;

  // GEt plant Stock Quantity
  function getStockByCategory()                              returns array of String;

}
