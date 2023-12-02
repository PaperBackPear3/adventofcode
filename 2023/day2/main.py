from sys import argv
import os


file_name = argv[1]

dir_path = os.path.dirname(os.path.realpath(__file__))
file1 = open(dir_path + "/" + file_name, "r")
Lines = file1.read().splitlines(keepends=False)

AVAILABLE_CUBES_PER_COLOR = {"red": 12, "green": 13, "blue": 14}


def check_if_game_is_possible(line):
    colors = line.split(";")
    for color in colors:
        cubes = color.split(",")
        for cube in cubes:
            [extra_space, number, color] = cube.split(" ")
            if int(number) > AVAILABLE_CUBES_PER_COLOR[color]:
                return False
    return True


def get_game_id_if_possible(line):
    [game_name, game_values] = line.split(":")
    game_id = int(game_name.split(" ")[1])
    if check_if_game_is_possible(game_values):
        return game_id
    else:
        return None


res = 0
for line in Lines:
    game_id = get_game_id_if_possible(line)
    if game_id:
        res += game_id
print(res)
