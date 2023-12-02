from sys import argv
import os


file_name = argv[1]

dir_path = os.path.dirname(os.path.realpath(__file__))
file1 = open(dir_path + "/" + file_name, "r")
Lines = file1.read().splitlines(keepends=False)




def get_max_by_color(line):
    max_per_color = {"blue": 0, "green": 0, "red": 0}
    colors = line.split(";")
    for color in colors:
        cubes = color.split(",")
        for cube in cubes:
            [extra_space, number, color] = cube.split(" ")
            if int(number) > max_per_color[color]:
                max_per_color[color] = int(number)

    return max_per_color


def find_power(line):
    game_values = line.split(":")[1]
    max = get_max_by_color(game_values)
    return max["blue"] * max["green"] * max["red"]


res = 0
for line in Lines:
    power = find_power(line)
    if power:
        res += power
print(res)
