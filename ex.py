string = str(input())
length = len(string)
reversed = True
new = ""
new_length = None
num_back_ticks = 0

for i in range(length):
    if string[i] == "_":
        num_back_ticks += 1


for i in range(length):
    if string[i] == "_":
        continue

    if string[i].lower() != string[new_length - 1 - i].lower():
        reversed = False
        break

print(reversed)
