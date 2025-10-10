from pymongo import MongoClient

uri = "mongodb+srv://nguyenducancbg:Ducan123@cluster0.rfivlvj.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0"
client = MongoClient(uri)

# kiểm tra kết nối
print(client.list_database_names())
