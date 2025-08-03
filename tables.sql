CREATE TABLE "orders" (
	"id"	INTEGER,
	"orderid"	TEXT,
	"order"	TEXT,
	"userid"	INTEGER,
	"total"	NUMERIC,
	"date"	DATETIME DEFAULT (datetime('now', 'localtime')),
	PRIMARY KEY("id" AUTOINCREMENT),
	CONSTRAINT "userid" FOREIGN KEY("userid") REFERENCES "users"("userid")
);

CREATE TABLE "products" (
	"productid"	INTEGER,
	"name"	TEXT,
	"description"	TEXT,
	"price"	NUMERIC,
	"category"	TEXT,
	"quantity"	INTEGER,
	PRIMARY KEY("productid" AUTOINCREMENT),
	CHECK("quantity" >= 0)
);

CREATE TABLE "users" (
	"userid"	INTEGER,
	"username"	TEXT,
	"password"	TEXT,
	"email"	TEXT,
	PRIMARY KEY("userid" AUTOINCREMENT)
);