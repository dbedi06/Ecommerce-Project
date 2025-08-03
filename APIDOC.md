# Dilshan Bedi and Heather Marquardt API Documentation
This API helps our Ecommerce website function. It makes things like getting info on products,
searching for products, Getting info on a single product, Getting a user's transaction history,
Logging in, Creating an account, and buying an item possible.


## Get all items or Search by name
**Request Format:** /products Or /products?search=term

**Request Type:** GET

**Returned Data Format**: JSON

**Description:**
Gets all products from the database and returns them as an array of JSON objects.
If the search query parameter is assigned, gets the matching products as an array of JSON objects with only their id.

**Example Request:**
/products
/products?search=cook

**Example Response:**

```json

Without the search query


  [
    {
      "productid": 6,
      "name": "Amazon Basics Neoprene Dumbbell Hand Weights",
      "description": "10 pound dumbbell (set of 2) for exercise and strength training",
      "price": 22,
      "category": "fitness",
      "quantity": 5
    },
    {
      "productid": 7,
      "name": "Amazon Basics Vinyl Kettlebell",
      "description": "15 pound kettlebell weight for exercise and strength training",
      "price": 18.99,
      "category": "fitness",
      "quantity": 27
    },
    ...
  ]

```

If search query exists

```json

  [
    {
      "productid": 14
    },
    {
      "productid": 18
    }
  ]

```

**Error Handling:**

Possible 500 Errors:
- If an error occurs while reading the database or performing a database operation, a 500 error code will be sent


## Get info on a single item based on id
**Request Format:** /item/:id

**Request Type:** GET

**Returned Data Format**: JSON

**Description:**
Gets information on a product with the matching productid as a JSON object in an array
Takes the product's id as a parameter

**Example Request:** /item/24

**Example Response:**

```json
[
  {
    "productid": 24,
    "name": "Carhartt Men's Knit Cuffed Beanie",
    "description": "Strechable rib-knit fabric",
    "price": 19.99,
    "category": "clothing",
    "quantity": 22
  }
]

```

**Error Handling:**

Possible 500 Errors:
- If an error occurs while reading the database or performing a database operation, a 500 error code will be sent

Possible 400 Errors:
- If the parameter is empty the service responds with a descriptive 400 status error.


## Get transaction history for a designated user
**Request Format:** /transactions/:user

**Request Type:** GET

**Returned Data Format**: JSON

**Description:**
Gets all transactions made by user as an array of JSON objects
Takes the user's id as a parameter

**Example Request:** /transactions/1

**Example Response:**

```json
[
  {
    "id": 1,
    "orderid": "UlY4Hgzv",
    "order": "[{\"productid\":1,\"quantity\":2}]",
    "userid": 1,
    "total": 59.98,
    "date": "2024-12-01 21:38:33"
  },
  {
    "id": 2,
    "orderid": "7udRe9FK",
    "order": "[{\"productid\":14,\"quantity\":2},{\"productid\":22,\"quantity\":1}]",
    "userid": 1,
    "total": 114.97,
    "date": "2024-12-02 10:05:53"
  },
  {
    "id": 3,
    "orderid": "PvnfXQmX",
    "order": "[{\"productid\":18,\"quantity\":1}]",
    "userid": 1,
    "total": 24.99,
    "date": "2024-12-02 10:22:45"
  }
]

```

**Error Handling:**

Possible 500 Errors:
- If an error occurs while reading the database or performing a database operation, a 500 error code will be sent

Possible 400 Errors:
- If the parameter is empty the service responds with a descriptive 400 status error.


## Login a user
**Request Format:** /login

**Request Type:** POST

**Returned Data Format**: Plain Text

**Description:**
Makes sure the username and password match + exist.
Takes username and password as body params from a form.
Returns the id of the user as plain text.

**Required Parameters:** username and password

**Example Request:**
/login

username: test
password: cse154

**Example Response:**

```
"1"
```

**Error Handling:**

Possible 500 Errors:
- If an error occurs while reading the database or performing a database operation, a 500 error code will be sent

Possible 400 Errors:
- If the user does not provide the necessary body parameters in their request, the service responds with a descriptive 400 status error.
- If the username is not in the database also throws a descriptive 400 status error
- If the password does not match with the username, throws a descriptive 400 status error


## Create a new account
**Request Format:** /signup

**Request Type:** POST

**Returned Data Format**: Plain Text

**Description:**
Creates a new account for the user.
Takes username, password, and email as body params from a form.
Returns a plain text response.

**Required Parameters:** username, password, and email

**Example Request:**
/signup

username: test3
password: cse154
email: random3@gmail.com

**Example Response:**

```
"Account created successfully!"
```

**Error Handling:**

Possible 500 Errors:
- If an error occurs while reading the database or performing a database operation, a 500 error code will be sent

Possible 400 Errors:
- If the user does not provide the necessary body parameters in their request, the service responds with a descriptive 400 status error.
- If the username already exists in the database, throws a descriptive 400 status error
- If the email already exists in the database, throws a descriptive 400 status error


## Make a purchase
**Request Format:** /buy

**Request Type:** POST

**Returned Data Format**: Plain Text

**Description:**
Creates a new purchase in the database.
Takes order, userid, total, and id as body parameters.
Returns a plain text response
**Required Parameters:** order, userid, total, and id

**Example Request:**
/buy

order: "[{"productid":1,"quantity":2}]"
userid: 1
total: 59.98
id: UlY4Hgzv

**Example Response:**

```
"Changes made successfully!"
```

**Error Handling:**

Possible 500 Errors:
- If an error occurs while reading the database or performing a database operation, a 500 error code will be sent

Possible 400 Errors:
- If the user does not provide the necessary body parameters in their request, the service responds with a descriptive 400 status error.