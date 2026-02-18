namespace my.nursery;

using {managed,cuid} from '@sap/cds/common';

//  entity Role :cuid  => automatically generate ID field in the entity 


//many to many Relationship
entity Roles {
    key roleId : UUID;
        role   : String enum{User; Admin;} default 'User';
        Users  : Composition of    many UserRoles on Users.role = $self;
}

entity UserRoles  {
    key  user :  Association to Users;
    key  role :  Association to Roles;
}


entity Users : managed { 
    key userId   : UUID;
        fullName : String  @assert.notNull;
        email    : String  @mandatory;
        password : String  @mandatory;
        userRole : Composition of    many UserRoles on userRole.user = $self;
        Orders   : Association to many UserOrders.Orders
                       on Orders.user = $self;
}

entity Images : managed {
    key imageId  : UUID;
        imageUrl : String      @mandatory;
        altText  : String(255) @mandatory;
        plants   : Association to many Plants
                       on plants.image = $self;
}

entity Categories {
    key categoryId   : UUID;
        categoryName : String;
        plants       : Association to many Plants
                           on plants.category = $self;
}

aspect AuditFields {
    isDeleted          : Boolean default false; 
    lastStockCheck     : Timestamp;
    internalRemarks    : String(500);
 }

entity Plants : AuditFields {
    key plantId        : UUID;
        commonName     : String  @assert.notNull;
        scientificName : String;
        price          : Decimal(10, 2);
        stockQuantity  : Integer;
        category       : Association to Categories;
        image          : Association to Images;
        qualities      : array of String;
        orderItems     : Association to many UserOrders.orderItems
                             on orderItems.plant = $self;
}

type Status : String enum {
    Pending;
    Completed;
    Canceled;
}


context UserOrders {

    entity Orders    : managed {
    key orderId      : UUID;
        totalRevenue : Decimal(10, 2) @mandatory;
        orderStatus  : Status default 'Pending'; // literal
        user         : Association to Users;
        orderItems   : Composition of many orderItems
                           on orderItems.order = $self;
}



entity orderItems {
    key orderItemId  : UUID;
        quantity     : Integer @assert.range: [
            6,
            999999
        ]; // should be order greater than 5 quantity
        pricePerUnit : Decimal(10, 2);
        order        : Association to Orders;
        plant        : Association to Plants;
}

}
























//   entity User {
//     key ID : UUID;
//     userName : String(50);
//     email : String(30);
//     password :String(30);
//     PhoneNo : String(10);
//     hobbies : array of  String;
//   }

//   type Price : Decimal(10,3);

//   //enum defines a strict set of rules.
//   type Status : String enum {
//     Available;
//     OutOfStock;
//     Discontinued;
// };

//   entity Plant {
//     key ID : UUID;
//     scientificName : String @mandatory;
//     color : String ;
//     isIndoor : Boolean;
//     lastWatered : DateTime;
//     price : Price @assert.notNull;
//     status: Status;
//     features : array of  String;
//   }
