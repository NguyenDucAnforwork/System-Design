from pymongo import MongoClient

uri = "mongodb+srv:/abcxyz"
client = MongoClient(uri)

# kiểm tra kết nối
print(client.list_database_names())
