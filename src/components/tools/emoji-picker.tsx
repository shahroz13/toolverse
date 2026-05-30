"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Copy, Check } from "lucide-react";

interface EmojiItem {
  emoji: string;
  name: string;
  keywords: string;
}

interface EmojiCategory {
  id: string;
  label: string;
  icon: string;
  emojis: EmojiItem[];
}

const EMOJI_DATA: EmojiCategory[] = [
  {
    id: "smileys",
    label: "Smileys",
    icon: "😀",
    emojis: [
      { emoji: "😀", name: "Grinning", keywords: "smile happy" },
      { emoji: "😃", name: "Smiley", keywords: "smile happy" },
      { emoji: "😄", name: "Smile", keywords: "smile happy" },
      { emoji: "😁", name: "Grin", keywords: "smile happy teeth" },
      { emoji: "😆", name: "Laughing", keywords: "laugh happy" },
      { emoji: "😅", name: "Sweat Smile", keywords: "nervous happy" },
      { emoji: "🤣", name: "ROFL", keywords: "laugh rolling funny" },
      { emoji: "😂", name: "Joy", keywords: "laugh cry tears" },
      { emoji: "🙂", name: "Slightly Smiling", keywords: "smile" },
      { emoji: "😉", name: "Wink", keywords: "wink flirt" },
      { emoji: "😊", name: "Blush", keywords: "shy smile" },
      { emoji: "😇", name: "Innocent", keywords: "angel halo" },
      { emoji: "🥰", name: "Love", keywords: "love hearts" },
      { emoji: "😍", name: "Heart Eyes", keywords: "love heart eyes" },
      { emoji: "🤩", name: "Star Struck", keywords: "star excited" },
      { emoji: "😘", name: "Kiss", keywords: "kiss love" },
      { emoji: "😗", name: "Kissing", keywords: "kiss" },
      { emoji: "😚", name: "Kissing Closed Eyes", keywords: "kiss" },
      { emoji: "😙", name: "Kissing Smiling Eyes", keywords: "kiss" },
      { emoji: "🥲", name: "Smiling Tear", keywords: "sad smile tear" },
      { emoji: "😋", name: "Yum", keywords: "tasty delicious food" },
      { emoji: "😛", name: "Tongue", keywords: "tongue playful" },
      { emoji: "😜", name: "Winking Tongue", keywords: "wink tongue" },
      { emoji: "🤪", name: "Zany", keywords: "crazy wild" },
      { emoji: "😝", name: "Squinting Tongue", keywords: "tongue" },
      { emoji: "🤑", name: "Money Mouth", keywords: "money rich" },
      { emoji: "🤗", name: "Hug", keywords: "hug embrace" },
      { emoji: "🤭", name: "Hand Over Mouth", keywords: "oops shy" },
      { emoji: "🤫", name: "Shushing", keywords: "quiet silent" },
      { emoji: "🤔", name: "Thinking", keywords: "think hmm" },
      { emoji: "🫡", name: "Salute", keywords: "military respect" },
      { emoji: "🤐", name: "Zipper Mouth", keywords: "quiet silent" },
      { emoji: "🤨", name: "Raised Eyebrow", keywords: "skeptical suspicious" },
      { emoji: "😐", name: "Neutral", keywords: "neutral expressionless" },
      { emoji: "😑", name: "Expressionless", keywords: "blank" },
      { emoji: "😶", name: "No Mouth", keywords: "silent mute" },
      { emoji: "🫥", name: "Dotted Line Face", keywords: "invisible hidden" },
      { emoji: "😏", name: "Smirk", keywords: "smirk sarcastic" },
      { emoji: "😒", name: "Unamused", keywords: "bored unimpressed" },
      { emoji: "🙄", name: "Eye Roll", keywords: "annoyed whatever" },
      { emoji: "😬", name: "Grimacing", keywords: "awkward cringe" },
      { emoji: "😮‍💨", name: "Exhaling", keywords: "sigh relief" },
      { emoji: "🤥", name: "Lying", keywords: "lie pinocchio" },
      { emoji: "😌", name: "Relieved", keywords: "peaceful calm" },
      { emoji: "😔", name: "Pensive", keywords: "sad thoughtful" },
      { emoji: "😪", name: "Sleepy", keywords: "tired sleep" },
      { emoji: "🤤", name: "Drooling", keywords: "drool yummy" },
      { emoji: "😴", name: "Sleeping", keywords: "sleep zzz" },
      { emoji: "😷", name: "Mask", keywords: "sick mask" },
      { emoji: "🤒", name: "Thermometer", keywords: "sick fever" },
      { emoji: "🤕", name: "Bandage", keywords: "hurt injured" },
      { emoji: "🤢", name: "Nauseated", keywords: "sick gross" },
      { emoji: "🤮", name: "Vomiting", keywords: "sick throw up" },
      { emoji: "🥵", name: "Hot", keywords: "heat warm" },
      { emoji: "🥶", name: "Cold", keywords: "cold freezing" },
      { emoji: "🥴", name: "Woozy", keywords: "dizzy drunk" },
      { emoji: "😵", name: "Dizzy", keywords: "dizzy" },
      { emoji: "🤯", name: "Exploding Head", keywords: "mind blown shock" },
      { emoji: "🤠", name: "Cowboy", keywords: "cowboy hat western" },
      { emoji: "🥳", name: "Party", keywords: "celebration birthday" },
      { emoji: "🥸", name: "Disguised", keywords: "disguise fake nose" },
      { emoji: "😎", name: "Cool", keywords: "cool sunglasses" },
      { emoji: "🤓", name: "Nerd", keywords: "nerd glasses smart" },
      { emoji: "🧐", name: "Monocle", keywords: "inspect examine" },
      { emoji: "😕", name: "Confused", keywords: "confused" },
      { emoji: "🫤", name: "Diagonal Mouth", keywords: "unsure ambivalent" },
      { emoji: "😟", name: "Worried", keywords: "worried concerned" },
      { emoji: "🙁", name: "Frowning", keywords: "sad frown" },
      { emoji: "☹️", name: "Frown", keywords: "sad" },
      { emoji: "😮", name: "Open Mouth", keywords: "surprised oh" },
      { emoji: "😯", name: "Hushed", keywords: "surprised quiet" },
      { emoji: "😲", name: "Astonished", keywords: "shocked amazed" },
      { emoji: "😳", name: "Flushed", keywords: "embarrassed red" },
      { emoji: "🥺", name: "Pleading", keywords: "please begging" },
      { emoji: "🥹", name: "Holding Tears", keywords: "emotional proud" },
      { emoji: "😦", name: "Frowning Open Mouth", keywords: "shocked sad" },
      { emoji: "😧", name: "Anguished", keywords: "distressed" },
      { emoji: "😨", name: "Fearful", keywords: "scared afraid" },
      { emoji: "😰", name: "Anxious", keywords: "anxious worried sweat" },
      { emoji: "😥", name: "Sad Relieved", keywords: "disappointed sad" },
      { emoji: "😢", name: "Crying", keywords: "sad cry tear" },
      { emoji: "😭", name: "Sobbing", keywords: "cry bawling" },
      { emoji: "😱", name: "Screaming", keywords: "fear horror" },
      { emoji: "😖", name: "Confounded", keywords: "frustrated" },
      { emoji: "😣", name: "Persevere", keywords: "struggle" },
      { emoji: "😞", name: "Disappointed", keywords: "sad disappointed" },
      { emoji: "😓", name: "Downcast Sweat", keywords: "sweat stressed" },
      { emoji: "😩", name: "Weary", keywords: "tired exhausted" },
      { emoji: "😫", name: "Tired", keywords: "tired exhausted" },
      { emoji: "🥱", name: "Yawning", keywords: "tired bored yawn" },
      { emoji: "😤", name: "Huff", keywords: "angry huff" },
      { emoji: "😡", name: "Angry", keywords: "angry mad" },
      { emoji: "😠", name: "Angry Face", keywords: "angry" },
      { emoji: "🤬", name: "Cursing", keywords: "swear angry" },
      { emoji: "😈", name: "Devil Smile", keywords: "evil devil mischievous" },
      { emoji: "👿", name: "Devil Angry", keywords: "devil angry evil" },
      { emoji: "💀", name: "Skull", keywords: "dead skull" },
      { emoji: "☠️", name: "Skull Crossbones", keywords: "danger poison" },
      { emoji: "💩", name: "Poop", keywords: "poop funny" },
      { emoji: "🤡", name: "Clown", keywords: "clown funny" },
      { emoji: "👹", name: "Ogre", keywords: "monster ogre" },
      { emoji: "👺", name: "Goblin", keywords: "goblin monster" },
      { emoji: "👻", name: "Ghost", keywords: "ghost spooky" },
      { emoji: "👽", name: "Alien", keywords: "alien ufo" },
      { emoji: "👾", name: "Alien Monster", keywords: "alien game" },
      { emoji: "🤖", name: "Robot", keywords: "robot machine" },
      { emoji: "😺", name: "Smiling Cat", keywords: "cat smile" },
      { emoji: "😸", name: "Grinning Cat", keywords: "cat grin" },
      { emoji: "😹", name: "Joy Cat", keywords: "cat laugh" },
      { emoji: "😻", name: "Heart Eyes Cat", keywords: "cat love" },
      { emoji: "😼", name: "Smirk Cat", keywords: "cat smirk" },
      { emoji: "😽", name: "Kissing Cat", keywords: "cat kiss" },
      { emoji: "🙀", name: "Weary Cat", keywords: "cat shocked" },
      { emoji: "😿", name: "Crying Cat", keywords: "cat sad" },
      { emoji: "😾", name: "Pouting Cat", keywords: "cat angry" },
    ],
  },
  {
    id: "animals",
    label: "Animals",
    icon: "🐾",
    emojis: [
      { emoji: "🐶", name: "Dog", keywords: "dog pet puppy" },
      { emoji: "🐱", name: "Cat", keywords: "cat pet kitten" },
      { emoji: "🐭", name: "Mouse", keywords: "mouse rat" },
      { emoji: "🐹", name: "Hamster", keywords: "hamster pet" },
      { emoji: "🐰", name: "Rabbit", keywords: "rabbit bunny" },
      { emoji: "🦊", name: "Fox", keywords: "fox" },
      { emoji: "🐻", name: "Bear", keywords: "bear" },
      { emoji: "🐼", name: "Panda", keywords: "panda" },
      { emoji: "🐨", name: "Koala", keywords: "koala" },
      { emoji: "🐯", name: "Tiger", keywords: "tiger" },
      { emoji: "🦁", name: "Lion", keywords: "lion" },
      { emoji: "🐮", name: "Cow", keywords: "cow" },
      { emoji: "🐷", name: "Pig", keywords: "pig" },
      { emoji: "🐸", name: "Frog", keywords: "frog" },
      { emoji: "🐵", name: "Monkey", keywords: "monkey" },
      { emoji: "🐔", name: "Chicken", keywords: "chicken" },
      { emoji: "🐧", name: "Penguin", keywords: "penguin" },
      { emoji: "🐦", name: "Bird", keywords: "bird" },
      { emoji: "🦅", name: "Eagle", keywords: "eagle" },
      { emoji: "🦆", name: "Duck", keywords: "duck" },
      { emoji: "🦉", name: "Owl", keywords: "owl wise" },
      { emoji: "🦇", name: "Bat", keywords: "bat" },
      { emoji: "🐺", name: "Wolf", keywords: "wolf" },
      { emoji: "🐗", name: "Boar", keywords: "boar pig" },
      { emoji: "🐴", name: "Horse", keywords: "horse" },
      { emoji: "🦄", name: "Unicorn", keywords: "unicorn magical" },
      { emoji: "🐝", name: "Bee", keywords: "bee insect honey" },
      { emoji: "🪱", name: "Worm", keywords: "worm" },
      { emoji: "🐛", name: "Bug", keywords: "bug insect" },
      { emoji: "🦋", name: "Butterfly", keywords: "butterfly" },
      { emoji: "🐌", name: "Snail", keywords: "snail slow" },
      { emoji: "🐞", name: "Ladybug", keywords: "ladybug" },
      { emoji: "🐜", name: "Ant", keywords: "ant insect" },
      { emoji: "🪰", name: "Fly", keywords: "fly insect" },
      { emoji: "🪲", name: "Beetle", keywords: "beetle insect" },
      { emoji: "🦗", name: "Cricket", keywords: "cricket insect" },
      { emoji: "🕷️", name: "Spider", keywords: "spider" },
      { emoji: "🦂", name: "Scorpion", keywords: "scorpion" },
      { emoji: "🐢", name: "Turtle", keywords: "turtle slow" },
      { emoji: "🐍", name: "Snake", keywords: "snake serpent" },
      { emoji: "🦎", name: "Lizard", keywords: "lizard" },
      { emoji: "🦖", name: "T-Rex", keywords: "dinosaur trex" },
      { emoji: "🦕", name: "Sauropod", keywords: "dinosaur" },
      { emoji: "🐙", name: "Octopus", keywords: "octopus" },
      { emoji: "🦑", name: "Squid", keywords: "squid" },
      { emoji: "🦐", name: "Shrimp", keywords: "shrimp" },
      { emoji: "🦞", name: "Lobster", keywords: "lobster" },
      { emoji: "🦀", name: "Crab", keywords: "crab" },
      { emoji: "🐡", name: "Blowfish", keywords: "fish puffer" },
      { emoji: "🐠", name: "Tropical Fish", keywords: "fish tropical" },
      { emoji: "🐟", name: "Fish", keywords: "fish" },
      { emoji: "🐬", name: "Dolphin", keywords: "dolphin" },
      { emoji: "🐳", name: "Whale", keywords: "whale" },
      { emoji: "🐋", name: "Spouting Whale", keywords: "whale" },
      { emoji: "🦈", name: "Shark", keywords: "shark" },
      { emoji: "🐊", name: "Crocodile", keywords: "crocodile alligator" },
      { emoji: "🐅", name: "Tiger Face", keywords: "tiger" },
      { emoji: "🐆", name: "Leopard", keywords: "leopard" },
      { emoji: "🦓", name: "Zebra", keywords: "zebra" },
      { emoji: "🦍", name: "Gorilla", keywords: "gorilla" },
      { emoji: "🦧", name: "Orangutan", keywords: "orangutan ape" },
      { emoji: "🐘", name: "Elephant", keywords: "elephant" },
      { emoji: "🦛", name: "Hippo", keywords: "hippo" },
      { emoji: "🦏", name: "Rhinoceros", keywords: "rhino" },
      { emoji: "🐪", name: "Camel", keywords: "camel" },
      { emoji: "🐫", name: "Two-Hump Camel", keywords: "camel" },
      { emoji: "🦒", name: "Giraffe", keywords: "giraffe" },
      { emoji: "🦘", name: "Kangaroo", keywords: "kangaroo" },
      { emoji: "🦬", name: "Bison", keywords: "bison buffalo" },
      { emoji: "🐃", name: "Water Buffalo", keywords: "buffalo" },
      { emoji: "🐂", name: "Ox", keywords: "ox bull" },
      { emoji: "🐄", name: "Cow Face", keywords: "cow" },
      { emoji: "🐎", name: "Horse Racing", keywords: "horse race" },
      { emoji: "🐖", name: "Pig Face", keywords: "pig" },
      { emoji: "🐏", name: "Ram", keywords: "ram sheep" },
      { emoji: "🐑", name: "Ewe", keywords: "sheep" },
      { emoji: "🦙", name: "Llama", keywords: "llama alpaca" },
      { emoji: "🐕", name: "Dog Face", keywords: "dog" },
      { emoji: "🐩", name: "Poodle", keywords: "poodle dog" },
      { emoji: "🦮", name: "Guide Dog", keywords: "guide dog" },
      { emoji: "🐕‍🦺", name: "Service Dog", keywords: "service dog" },
      { emoji: "🐈", name: "Cat Face", keywords: "cat" },
      { emoji: "🪶", name: "Feather", keywords: "feather" },
      { emoji: "🐓", name: "Rooster", keywords: "rooster chicken" },
      { emoji: "🦃", name: "Turkey", keywords: "turkey" },
      { emoji: "🦚", name: "Peacock", keywords: "peacock" },
      { emoji: "🦜", name: "Parrot", keywords: "parrot" },
      { emoji: "🦢", name: "Swan", keywords: "swan" },
      { emoji: "🦩", name: "Flamingo", keywords: "flamingo" },
      { emoji: "🕊️", name: "Dove", keywords: "dove peace" },
    ],
  },
  {
    id: "food",
    label: "Food",
    icon: "🍔",
    emojis: [
      { emoji: "🍎", name: "Apple", keywords: "apple fruit red" },
      { emoji: "🍐", name: "Pear", keywords: "pear fruit" },
      { emoji: "🍊", name: "Orange", keywords: "orange fruit" },
      { emoji: "🍋", name: "Lemon", keywords: "lemon sour" },
      { emoji: "🍌", name: "Banana", keywords: "banana fruit" },
      { emoji: "🍉", name: "Watermelon", keywords: "watermelon fruit" },
      { emoji: "🍇", name: "Grapes", keywords: "grapes wine fruit" },
      { emoji: "🍓", name: "Strawberry", keywords: "strawberry fruit" },
      { emoji: "🫐", name: "Blueberries", keywords: "blueberry fruit" },
      { emoji: "🍈", name: "Melon", keywords: "melon fruit" },
      { emoji: "🍒", name: "Cherries", keywords: "cherry fruit" },
      { emoji: "🍑", name: "Peach", keywords: "peach fruit" },
      { emoji: "🥭", name: "Mango", keywords: "mango fruit" },
      { emoji: "🍍", name: "Pineapple", keywords: "pineapple fruit" },
      { emoji: "🥥", name: "Coconut", keywords: "coconut" },
      { emoji: "🥝", name: "Kiwi", keywords: "kiwi fruit" },
      { emoji: "🍅", name: "Tomato", keywords: "tomato" },
      { emoji: "🥑", name: "Avocado", keywords: "avocado" },
      { emoji: "🍆", name: "Eggplant", keywords: "eggplant" },
      { emoji: "🥦", name: "Broccoli", keywords: "broccoli vegetable" },
      { emoji: "🥬", name: "Leafy Green", keywords: "vegetable green" },
      { emoji: "🥒", name: "Cucumber", keywords: "cucumber pickle" },
      { emoji: "🌶️", name: "Pepper", keywords: "pepper spicy hot" },
      { emoji: "🫑", name: "Bell Pepper", keywords: "pepper" },
      { emoji: "🌽", name: "Corn", keywords: "corn maize" },
      { emoji: "🥕", name: "Carrot", keywords: "carrot" },
      { emoji: "🧄", name: "Garlic", keywords: "garlic" },
      { emoji: "🧅", name: "Onion", keywords: "onion" },
      { emoji: "🥔", name: "Potato", keywords: "potato" },
      { emoji: "🍠", name: "Sweet Potato", keywords: "sweet potato" },
      { emoji: "🍔", name: "Hamburger", keywords: "burger hamburger" },
      { emoji: "🍟", name: "Fries", keywords: "fries french" },
      { emoji: "🍕", name: "Pizza", keywords: "pizza slice" },
      { emoji: "🌭", name: "Hot Dog", keywords: "hotdog" },
      { emoji: "🥪", name: "Sandwich", keywords: "sandwich" },
      { emoji: "🌮", name: "Taco", keywords: "taco mexican" },
      { emoji: "🌯", name: "Burrito", keywords: "burrito mexican" },
      { emoji: "🫔", name: "Tamale", keywords: "tamale" },
      { emoji: "🥙", name: "Pita", keywords: "pita gyro" },
      { emoji: "🧆", name: "Falafel", keywords: "falafel" },
      { emoji: "🥗", name: "Salad", keywords: "salad healthy" },
      { emoji: "🍝", name: "Spaghetti", keywords: "pasta spaghetti" },
      { emoji: "🍜", name: "Noodles", keywords: "noodles ramen" },
      { emoji: "🍲", name: "Soup", keywords: "soup stew" },
      { emoji: "🍛", name: "Curry", keywords: "curry indian" },
      { emoji: "🍣", name: "Sushi", keywords: "sushi japanese" },
      { emoji: "🍱", name: "Bento", keywords: "bento japanese" },
      { emoji: "🥟", name: "Dumpling", keywords: "dumpling" },
      { emoji: "🦪", name: "Oyster", keywords: "oyster" },
      { emoji: "🍤", name: "Fried Shrimp", keywords: "shrimp tempura" },
      { emoji: "🍙", name: "Rice Ball", keywords: "rice onigiri" },
      { emoji: "🍚", name: "Rice", keywords: "rice" },
      { emoji: "🍘", name: "Rice Cracker", keywords: "cracker" },
      { emoji: "🍥", name: "Fish Cake", keywords: "fish cake" },
      { emoji: "🥠", name: "Fortune Cookie", keywords: "fortune cookie" },
      { emoji: "🥮", name: "Mooncake", keywords: "mooncake" },
      { emoji: "🍢", name: "Oden", keywords: "oden skewer" },
      { emoji: "🍡", name: "Dango", keywords: "dango sweet" },
      { emoji: "🥡", name: "Takeout", keywords: "takeout box" },
      { emoji: "🍰", name: "Cake", keywords: "cake dessert" },
      { emoji: "🎂", name: "Birthday Cake", keywords: "birthday cake" },
      { emoji: "🧁", name: "Cupcake", keywords: "cupcake" },
      { emoji: "🥧", name: "Pie", keywords: "pie" },
      { emoji: "🍫", name: "Chocolate", keywords: "chocolate candy" },
      { emoji: "🍬", name: "Candy", keywords: "candy sweet" },
      { emoji: "🍭", name: "Lollipop", keywords: "lollipop candy" },
      { emoji: "🍩", name: "Doughnut", keywords: "doughnut donut" },
      { emoji: "🍪", name: "Cookie", keywords: "cookie" },
      { emoji: "☕", name: "Coffee", keywords: "coffee hot" },
      { emoji: "🍵", name: "Tea", keywords: "tea green" },
      { emoji: "🧃", name: "Juice Box", keywords: "juice drink" },
      { emoji: "🥤", name: "Cup with Straw", keywords: "drink smoothie" },
      { emoji: "🧋", name: "Bubble Tea", keywords: "boba bubble tea" },
      { emoji: "🍺", name: "Beer", keywords: "beer drink" },
      { emoji: "🍻", name: "Clinking Beers", keywords: "cheers beer" },
      { emoji: "🥂", name: "Clinking Glasses", keywords: "cheers champagne" },
      { emoji: "🍷", name: "Wine", keywords: "wine glass" },
      { emoji: "🥃", name: "Whisky", keywords: "whisky liquor" },
      { emoji: "🍸", name: "Cocktail", keywords: "cocktail martini" },
      { emoji: "🍹", name: "Tropical Drink", keywords: "tropical cocktail" },
      { emoji: "🧊", name: "Ice", keywords: "ice cold" },
    ],
  },
  {
    id: "activities",
    label: "Activities",
    icon: "⚽",
    emojis: [
      { emoji: "⚽", name: "Soccer", keywords: "soccer football" },
      { emoji: "🏀", name: "Basketball", keywords: "basketball" },
      { emoji: "🏈", name: "Football", keywords: "football american" },
      { emoji: "⚾", name: "Baseball", keywords: "baseball" },
      { emoji: "🥎", name: "Softball", keywords: "softball" },
      { emoji: "🎾", name: "Tennis", keywords: "tennis" },
      { emoji: "🏐", name: "Volleyball", keywords: "volleyball" },
      { emoji: "🏉", name: "Rugby", keywords: "rugby" },
      { emoji: "🥏", name: "Frisbee", keywords: "frisbee" },
      { emoji: "🎱", name: "Pool", keywords: "pool billiards" },
      { emoji: "🪀", name: "Yo-Yo", keywords: "yoyo" },
      { emoji: "🏓", name: "Ping Pong", keywords: "ping pong table tennis" },
      { emoji: "🏸", name: "Badminton", keywords: "badminton" },
      { emoji: "🏒", name: "Hockey", keywords: "hockey ice" },
      { emoji: "🥍", name: "Lacrosse", keywords: "lacrosse" },
      { emoji: "🏏", name: "Cricket", keywords: "cricket" },
      { emoji: "🥅", name: "Goal", keywords: "goal net" },
      { emoji: "⛳", name: "Golf", keywords: "golf" },
      { emoji: "🏹", name: "Bow & Arrow", keywords: "archery bow" },
      { emoji: "🎣", name: "Fishing", keywords: "fishing fish" },
      { emoji: "🤿", name: "Diving", keywords: "diving scuba" },
      { emoji: "🥊", name: "Boxing Glove", keywords: "boxing fight" },
      { emoji: "🥋", name: "Martial Arts", keywords: "karate martial arts" },
      { emoji: "🎽", name: "Running Shirt", keywords: "running" },
      { emoji: "⛸️", name: "Ice Skate", keywords: "skating ice" },
      { emoji: "🛷", name: "Sled", keywords: "sled winter" },
      { emoji: "🎿", name: "Ski", keywords: "ski winter" },
      { emoji: "⛷️", name: "Skier", keywords: "ski" },
      { emoji: "🏂", name: "Snowboard", keywords: "snowboard" },
      { emoji: "🪂", name: "Parachute", keywords: "parachute skydive" },
      { emoji: "🏋️", name: "Weightlifting", keywords: "weight gym" },
      { emoji: "🤸", name: "Cartwheel", keywords: "gymnastics" },
      { emoji: "🤼", name: "Wrestling", keywords: "wrestling" },
      { emoji: "🤽", name: "Water Polo", keywords: "water polo" },
      { emoji: "🤾", name: "Handball", keywords: "handball" },
      { emoji: "🏌️", name: "Golfing", keywords: "golf" },
      { emoji: "🏇", name: "Horse Racing", keywords: "horse racing" },
      { emoji: "🧘", name: "Yoga", keywords: "yoga meditation" },
      { emoji: "🏄", name: "Surfing", keywords: "surfing wave" },
      { emoji: "🏊", name: "Swimming", keywords: "swimming" },
      { emoji: "🤹", name: "Juggling", keywords: "juggling" },
      { emoji: "🎭", name: "Performing Arts", keywords: "theater drama" },
      { emoji: "🎨", name: "Art", keywords: "art paint palette" },
      { emoji: "🎬", name: "Clapper", keywords: "movie film" },
      { emoji: "🎤", name: "Microphone", keywords: "microphone sing karaoke" },
      { emoji: "🎧", name: "Headphones", keywords: "headphones music" },
      { emoji: "🎼", name: "Musical Score", keywords: "music notes" },
      { emoji: "🎹", name: "Piano", keywords: "piano keyboard" },
      { emoji: "🥁", name: "Drum", keywords: "drum" },
      { emoji: "🎷", name: "Saxophone", keywords: "saxophone jazz" },
      { emoji: "🎺", name: "Trumpet", keywords: "trumpet" },
      { emoji: "🎸", name: "Guitar", keywords: "guitar rock" },
      { emoji: "🪕", name: "Banjo", keywords: "banjo" },
      { emoji: "🎻", name: "Violin", keywords: "violin" },
      { emoji: "🎲", name: "Die", keywords: "dice game" },
      { emoji: "♟️", name: "Chess Pawn", keywords: "chess" },
      { emoji: "🎯", name: "Bullseye", keywords: "target dart" },
      { emoji: "🎳", name: "Bowling", keywords: "bowling" },
      { emoji: "🎮", name: "Game Controller", keywords: "game controller video" },
      { emoji: "🕹️", name: "Joystick", keywords: "joystick game" },
      { emoji: "🎰", name: "Slot Machine", keywords: "slot machine casino" },
      { emoji: "🧩", name: "Puzzle", keywords: "puzzle jigsaw" },
      { emoji: "🪄", name: "Magic Wand", keywords: "magic wand" },
    ],
  },
  {
    id: "travel",
    label: "Travel",
    icon: "✈️",
    emojis: [
      { emoji: "🚗", name: "Car", keywords: "car automobile" },
      { emoji: "🚕", name: "Taxi", keywords: "taxi cab" },
      { emoji: "🚌", name: "Bus", keywords: "bus" },
      { emoji: "🚎", name: "Trolleybus", keywords: "trolley bus" },
      { emoji: "🏎️", name: "Race Car", keywords: "racing car" },
      { emoji: "🚓", name: "Police Car", keywords: "police car" },
      { emoji: "🚑", name: "Ambulance", keywords: "ambulance" },
      { emoji: "🚒", name: "Fire Truck", keywords: "fire truck" },
      { emoji: "🚐", name: "Minibus", keywords: "minibus van" },
      { emoji: "🛻", name: "Pickup", keywords: "pickup truck" },
      { emoji: "🚚", name: "Truck", keywords: "truck delivery" },
      { emoji: "🚛", name: "Articulated Lorry", keywords: "lorry truck" },
      { emoji: "🚜", name: "Tractor", keywords: "tractor farm" },
      { emoji: "🏍️", name: "Motorcycle", keywords: "motorcycle bike" },
      { emoji: "🛵", name: "Scooter", keywords: "scooter" },
      { emoji: "🚲", name: "Bicycle", keywords: "bicycle bike" },
      { emoji: "🛴", name: "Kick Scooter", keywords: "scooter" },
      { emoji: "🛹", name: "Skateboard", keywords: "skateboard" },
      { emoji: "🛼", name: "Roller Skate", keywords: "roller skate" },
      { emoji: "🚏", name: "Bus Stop", keywords: "bus stop" },
      { emoji: "🛣️", name: "Motorway", keywords: "highway road" },
      { emoji: "🛤️", name: "Railway Track", keywords: "railway train" },
      { emoji: "⛽", name: "Fuel Pump", keywords: "fuel gas station" },
      { emoji: "🚨", name: "Siren", keywords: "siren police emergency" },
      { emoji: "🚥", name: "Horizontal Traffic Light", keywords: "traffic light" },
      { emoji: "🚦", name: "Vertical Traffic Light", keywords: "traffic light" },
      { emoji: "🛑", name: "Stop Sign", keywords: "stop sign" },
      { emoji: "🚧", name: "Construction", keywords: "construction" },
      { emoji: "⚓", name: "Anchor", keywords: "anchor ship" },
      { emoji: "⛵", name: "Sailboat", keywords: "sailboat boat" },
      { emoji: "🛶", name: "Canoe", keywords: "canoe boat" },
      { emoji: "🚤", name: "Speedboat", keywords: "speedboat" },
      { emoji: "🛳️", name: "Ship", keywords: "ship cruise" },
      { emoji: "⛴️", name: "Ferry", keywords: "ferry boat" },
      { emoji: "🛥️", name: "Motor Boat", keywords: "motorboat" },
      { emoji: "🚢", name: "Ship", keywords: "ship" },
      { emoji: "✈️", name: "Airplane", keywords: "airplane flight" },
      { emoji: "🛩️", name: "Small Airplane", keywords: "airplane small" },
      { emoji: "🛫", name: "Takeoff", keywords: "airplane takeoff" },
      { emoji: "🛬", name: "Landing", keywords: "airplane landing" },
      { emoji: "🪂", name: "Parachute", keywords: "parachute" },
      { emoji: "💺", name: "Seat", keywords: "seat airplane" },
      { emoji: "🚁", name: "Helicopter", keywords: "helicopter" },
      { emoji: "🚟", name: "Suspension Railway", keywords: "railway" },
      { emoji: "🚠", name: "Mountain Cableway", keywords: "cable" },
      { emoji: "🚡", name: "Aerial Tramway", keywords: "tramway cable" },
      { emoji: "🛰️", name: "Satellite", keywords: "satellite space" },
      { emoji: "🚀", name: "Rocket", keywords: "rocket space launch" },
      { emoji: "🛸", name: "UFO", keywords: "ufo alien" },
      { emoji: "🌍", name: "Globe (Africa)", keywords: "earth globe world" },
      { emoji: "🌎", name: "Globe (Americas)", keywords: "earth globe world" },
      { emoji: "🌏", name: "Globe (Asia)", keywords: "earth globe world" },
      { emoji: "🗺️", name: "World Map", keywords: "map world" },
      { emoji: "🧭", name: "Compass", keywords: "compass direction" },
      { emoji: "🏔️", name: "Mountain", keywords: "mountain" },
      { emoji: "⛰️", name: "Mountain", keywords: "mountain" },
      { emoji: "🌋", name: "Volcano", keywords: "volcano eruption" },
      { emoji: "🗻", name: "Mount Fuji", keywords: "mount fuji japan" },
      { emoji: "🏕️", name: "Camping", keywords: "camping tent" },
      { emoji: "🏖️", name: "Beach", keywords: "beach umbrella" },
      { emoji: "🏜️", name: "Desert", keywords: "desert" },
      { emoji: "🏝️", name: "Island", keywords: "island desert" },
      { emoji: "🏞️", name: "Park", keywords: "park nature" },
      { emoji: "🏟️", name: "Stadium", keywords: "stadium" },
      { emoji: "🏛️", name: "Classical Building", keywords: "building classical" },
      { emoji: "🏗️", name: "Building Construction", keywords: "construction crane" },
      { emoji: "🧱", name: "Brick", keywords: "brick" },
      { emoji: "🪨", name: "Rock", keywords: "rock stone" },
      { emoji: "🪵", name: "Wood", keywords: "wood log" },
      { emoji: "🛖", name: "Hut", keywords: "hut house" },
      { emoji: "🏘️", name: "Houses", keywords: "houses" },
      { emoji: "🏚️", name: "Derelict House", keywords: "abandoned house" },
      { emoji: "🏠", name: "House", keywords: "house home" },
      { emoji: "🏡", name: "House Garden", keywords: "house garden" },
      { emoji: "🏢", name: "Office", keywords: "office building" },
      { emoji: "🏣", name: "Post Office", keywords: "post office" },
      { emoji: "🏥", name: "Hospital", keywords: "hospital" },
      { emoji: "🏦", name: "Bank", keywords: "bank" },
      { emoji: "🏨", name: "Hotel", keywords: "hotel" },
      { emoji: "🏩", name: "Love Hotel", keywords: "love hotel" },
      { emoji: "🏪", name: "Convenience Store", keywords: "store shop" },
      { emoji: "🏫", name: "School", keywords: "school" },
      { emoji: "🏬", name: "Department Store", keywords: "store mall" },
      { emoji: "🏭", name: "Factory", keywords: "factory industrial" },
      { emoji: "🏯", name: "Japanese Castle", keywords: "castle japanese" },
      { emoji: "🏰", name: "Castle", keywords: "castle" },
      { emoji: "💒", name: "Wedding", keywords: "wedding chapel" },
      { emoji: "🗼", name: "Tokyo Tower", keywords: "tower tokyo" },
      { emoji: "🗽", name: "Statue of Liberty", keywords: "liberty statue" },
      { emoji: "⛪", name: "Church", keywords: "church" },
      { emoji: "🕌", name: "Mosque", keywords: "mosque" },
      { emoji: "🛕", name: "Hindu Temple", keywords: "temple hindu" },
      { emoji: "🕍", name: "Synagogue", keywords: "synagogue" },
      { emoji: "⛩️", name: "Shinto Shrine", keywords: "shrine shinto" },
      { emoji: "🕋", name: "Kaaba", keywords: "kaaba mecca" },
      { emoji: "⛲", name: "Fountain", keywords: "fountain" },
      { emoji: "⛺", name: "Tent", keywords: "tent camping" },
      { emoji: "🌁", name: "Foggy", keywords: "fog bridge" },
      { emoji: "🌃", name: "Night Stars", keywords: "night city" },
      { emoji: "🏙️", name: "Cityscape", keywords: "city skyline" },
      { emoji: "🌄", name: "Sunrise Mountains", keywords: "sunrise mountain" },
      { emoji: "🌅", name: "Sunset", keywords: "sunset" },
      { emoji: "🌆", name: "City Dusk", keywords: "city dusk" },
      { emoji: "🌇", name: "Sunset Buildings", keywords: "sunset city" },
      { emoji: "🌉", name: "Bridge Night", keywords: "bridge night" },
      { emoji: "🎠", name: "Carousel", keywords: "carousel" },
      { emoji: "🛝", name: "Playground Slide", keywords: "playground slide" },
      { emoji: "🎡", name: "Ferris Wheel", keywords: "ferris wheel" },
      { emoji: "🎢", name: "Roller Coaster", keywords: "roller coaster" },
    ],
  },
  {
    id: "objects",
    label: "Objects",
    icon: "💡",
    emojis: [
      { emoji: "⌚", name: "Watch", keywords: "watch time" },
      { emoji: "📱", name: "Phone", keywords: "phone mobile smartphone" },
      { emoji: "💻", name: "Laptop", keywords: "laptop computer" },
      { emoji: "⌨️", name: "Keyboard", keywords: "keyboard" },
      { emoji: "🖥️", name: "Desktop", keywords: "desktop computer monitor" },
      { emoji: "🖨️", name: "Printer", keywords: "printer" },
      { emoji: "🖱️", name: "Mouse", keywords: "mouse computer" },
      { emoji: "💽", name: "Computer Disk", keywords: "disk" },
      { emoji: "💾", name: "Floppy Disk", keywords: "floppy disk save" },
      { emoji: "💿", name: "CD", keywords: "cd disc" },
      { emoji: "📀", name: "DVD", keywords: "dvd disc" },
      { emoji: "🧮", name: "Abacus", keywords: "abacus calculate" },
      { emoji: "🎥", name: "Movie Camera", keywords: "camera movie" },
      { emoji: "📽️", name: "Projector", keywords: "projector film" },
      { emoji: "📷", name: "Camera", keywords: "camera photo" },
      { emoji: "📸", name: "Camera Flash", keywords: "camera flash photo" },
      { emoji: "📹", name: "Video Camera", keywords: "video camera" },
      { emoji: "📼", name: "VHS", keywords: "vhs tape" },
      { emoji: "🔍", name: "Magnifier Left", keywords: "search magnify" },
      { emoji: "🔎", name: "Magnifier Right", keywords: "search magnify" },
      { emoji: "💡", name: "Light Bulb", keywords: "light bulb idea" },
      { emoji: "🔦", name: "Flashlight", keywords: "flashlight" },
      { emoji: "📕", name: "Red Book", keywords: "book" },
      { emoji: "📗", name: "Green Book", keywords: "book" },
      { emoji: "📘", name: "Blue Book", keywords: "book" },
      { emoji: "📙", name: "Orange Book", keywords: "book" },
      { emoji: "📓", name: "Notebook", keywords: "notebook" },
      { emoji: "📒", name: "Ledger", keywords: "ledger notebook" },
      { emoji: "📚", name: "Books", keywords: "books library" },
      { emoji: "📖", name: "Open Book", keywords: "book read" },
      { emoji: "🔖", name: "Bookmark", keywords: "bookmark" },
      { emoji: "✏️", name: "Pencil", keywords: "pencil write" },
      { emoji: "🖊️", name: "Pen", keywords: "pen write" },
      { emoji: "🖋️", name: "Fountain Pen", keywords: "fountain pen" },
      { emoji: "📝", name: "Memo", keywords: "memo note pencil" },
      { emoji: "📌", name: "Pushpin", keywords: "pin pushpin" },
      { emoji: "📎", name: "Paperclip", keywords: "paperclip" },
      { emoji: "🔗", name: "Link", keywords: "link chain" },
      { emoji: "✂️", name: "Scissors", keywords: "scissors cut" },
      { emoji: "📐", name: "Triangular Ruler", keywords: "ruler" },
      { emoji: "📏", name: "Ruler", keywords: "ruler measure" },
      { emoji: "🧲", name: "Magnet", keywords: "magnet" },
      { emoji: "🔒", name: "Lock", keywords: "lock locked" },
      { emoji: "🔓", name: "Unlock", keywords: "unlock open" },
      { emoji: "🔑", name: "Key", keywords: "key" },
      { emoji: "🗝️", name: "Old Key", keywords: "key vintage" },
      { emoji: "🔨", name: "Hammer", keywords: "hammer tool" },
      { emoji: "🪓", name: "Axe", keywords: "axe tool" },
      { emoji: "⛏️", name: "Pick", keywords: "pickaxe tool" },
      { emoji: "🔧", name: "Wrench", keywords: "wrench tool" },
      { emoji: "🔩", name: "Nut & Bolt", keywords: "bolt nut" },
      { emoji: "⚙️", name: "Gear", keywords: "gear settings" },
      { emoji: "🧱", name: "Brick", keywords: "brick" },
      { emoji: "💰", name: "Money Bag", keywords: "money bag" },
      { emoji: "💴", name: "Yen", keywords: "yen money japan" },
      { emoji: "💵", name: "Dollar", keywords: "dollar money" },
      { emoji: "💶", name: "Euro", keywords: "euro money" },
      { emoji: "💷", name: "Pound", keywords: "pound money uk" },
      { emoji: "💳", name: "Credit Card", keywords: "credit card payment" },
      { emoji: "💎", name: "Gem", keywords: "gem diamond" },
      { emoji: "⚖️", name: "Balance Scale", keywords: "scale balance justice" },
      { emoji: "🧰", name: "Toolbox", keywords: "toolbox tools" },
      { emoji: "🧲", name: "Magnet", keywords: "magnet" },
      { emoji: "🪜", name: "Ladder", keywords: "ladder" },
      { emoji: "💊", name: "Pill", keywords: "pill medicine" },
      { emoji: "🩹", name: "Band-Aid", keywords: "bandage adhesive" },
      { emoji: "🩺", name: "Stethoscope", keywords: "stethoscope doctor" },
      { emoji: "🧬", name: "DNA", keywords: "dna science" },
      { emoji: "🔬", name: "Microscope", keywords: "microscope science" },
      { emoji: "🔭", name: "Telescope", keywords: "telescope space" },
      { emoji: "🧪", name: "Test Tube", keywords: "test tube science" },
      { emoji: "🧫", name: "Petri Dish", keywords: "petri dish science" },
      { emoji: "🔋", name: "Battery", keywords: "battery power" },
      { emoji: "🪫", name: "Low Battery", keywords: "battery low" },
      { emoji: "🔌", name: "Plug", keywords: "plug electric" },
      { emoji: "💡", name: "Light Bulb", keywords: "bulb light idea" },
      { emoji: "🔦", name: "Flashlight", keywords: "flashlight" },
      { emoji: "🕯️", name: "Candle", keywords: "candle light" },
    ],
  },
  {
    id: "symbols",
    label: "Symbols",
    icon: "💯",
    emojis: [
      { emoji: "❤️", name: "Red Heart", keywords: "heart love" },
      { emoji: "🧡", name: "Orange Heart", keywords: "heart love orange" },
      { emoji: "💛", name: "Yellow Heart", keywords: "heart love yellow" },
      { emoji: "💚", name: "Green Heart", keywords: "heart love green" },
      { emoji: "💙", name: "Blue Heart", keywords: "heart love blue" },
      { emoji: "💜", name: "Purple Heart", keywords: "heart love purple" },
      { emoji: "🖤", name: "Black Heart", keywords: "heart love black" },
      { emoji: "🤍", name: "White Heart", keywords: "heart love white" },
      { emoji: "🤎", name: "Brown Heart", keywords: "heart love brown" },
      { emoji: "💔", name: "Broken Heart", keywords: "heart broken sad" },
      { emoji: "❣️", name: "Exclamation Heart", keywords: "heart" },
      { emoji: "💕", name: "Two Hearts", keywords: "hearts love" },
      { emoji: "💞", name: "Revolving Hearts", keywords: "hearts love" },
      { emoji: "💓", name: "Beating Heart", keywords: "heart beat" },
      { emoji: "💗", name: "Growing Heart", keywords: "heart grow" },
      { emoji: "💖", name: "Sparkling Heart", keywords: "heart sparkle" },
      { emoji: "💘", name: "Cupid Heart", keywords: "heart cupid love" },
      { emoji: "💝", name: "Gift Heart", keywords: "heart gift" },
      { emoji: "💟", name: "Heart Decoration", keywords: "heart" },
      { emoji: "☮️", name: "Peace", keywords: "peace" },
      { emoji: "✝️", name: "Cross", keywords: "cross christian" },
      { emoji: "☪️", name: "Star and Crescent", keywords: "islam muslim" },
      { emoji: "🕉️", name: "Om", keywords: "om hindu" },
      { emoji: "✡️", name: "Star of David", keywords: "david jewish" },
      { emoji: "🔯", name: "Six Pointed Star", keywords: "star" },
      { emoji: "☸️", name: "Dharma Wheel", keywords: "buddhist dharma" },
      { emoji: "✡️", name: "Menorah", keywords: "menorah jewish" },
      { emoji: "♾️", name: "Infinity", keywords: "infinity forever" },
      { emoji: "❓", name: "Question", keywords: "question" },
      { emoji: "❗", name: "Exclamation", keywords: "exclamation" },
      { emoji: "‼️", name: "Double Exclamation", keywords: "exclamation" },
      { emoji: "⁉️", name: "Exclamation Question", keywords: "question" },
      { emoji: "✔️", name: "Check", keywords: "check mark done" },
      { emoji: "✅", name: "Green Check", keywords: "check done correct" },
      { emoji: "❌", name: "Cross Mark", keywords: "cross wrong no" },
      { emoji: "❎", name: "Cross Mark Box", keywords: "no cross" },
      { emoji: "⭕", name: "Circle", keywords: "circle" },
      { emoji: "🛑", name: "Stop", keywords: "stop" },
      { emoji: "⛔", name: "No Entry", keywords: "no entry forbidden" },
      { emoji: "📛", name: "Name Badge", keywords: "badge name" },
      { emoji: "🚫", name: "Prohibited", keywords: "prohibited no" },
      { emoji: "💯", name: "Hundred", keywords: "hundred 100 perfect" },
      { emoji: "🔥", name: "Fire", keywords: "fire hot" },
      { emoji: "✨", name: "Sparkles", keywords: "sparkle shine" },
      { emoji: "🌟", name: "Glowing Star", keywords: "star glow" },
      { emoji: "⭐", name: "Star", keywords: "star" },
      { emoji: "💫", name: "Dizzy Star", keywords: "star dizzy" },
      { emoji: "⚡", name: "Lightning", keywords: "lightning electric" },
      { emoji: "☄️", name: "Comet", keywords: "comet space" },
      { emoji: "💥", name: "Collision", keywords: "boom explosion" },
      { emoji: "💢", name: "Anger", keywords: "anger angry" },
      { emoji: "💦", name: "Sweat Drops", keywords: "water splash" },
      { emoji: "💨", name: "Dash", keywords: "wind fast" },
      { emoji: "🌀", name: "Cyclone", keywords: "cyclone hurricane" },
      { emoji: "🌈", name: "Rainbow", keywords: "rainbow" },
      { emoji: "☀️", name: "Sun", keywords: "sun sunny" },
      { emoji: "🌤️", name: "Sun Cloud", keywords: "partly cloudy" },
      { emoji: "⛅", name: "Cloud Sun", keywords: "cloudy" },
      { emoji: "🌥️", name: "Large Cloud Sun", keywords: "cloudy" },
      { emoji: "☁️", name: "Cloud", keywords: "cloud" },
      { emoji: "🌧️", name: "Rain", keywords: "rain" },
      { emoji: "⛈️", name: "Thunderstorm", keywords: "thunder storm" },
      { emoji: "🌩️", name: "Lightning Cloud", keywords: "lightning" },
      { emoji: "❄️", name: "Snowflake", keywords: "snow cold winter" },
      { emoji: "☃️", name: "Snowman", keywords: "snowman winter" },
      { emoji: "⛄", name: "Snowman No Snow", keywords: "snowman" },
      { emoji: "🌊", name: "Wave", keywords: "wave ocean water" },
      { emoji: "🌙", name: "Crescent Moon", keywords: "moon night" },
      { emoji: "🌚", name: "New Moon Face", keywords: "moon dark" },
      { emoji: "🌛", name: "First Quarter Moon", keywords: "moon" },
      { emoji: "🌜", name: "Last Quarter Moon", keywords: "moon" },
      { emoji: "🌡️", name: "Thermometer", keywords: "thermometer temperature" },
      { emoji: "🎈", name: "Balloon", keywords: "balloon party" },
      { emoji: "🎉", name: "Party Popper", keywords: "party celebration" },
      { emoji: "🎊", name: "Confetti", keywords: "confetti party" },
      { emoji: "🎋", name: "Tanabata Tree", keywords: "tree wish" },
      { emoji: "🎍", name: "Pine Decoration", keywords: "bamboo" },
      { emoji: "🎎", name: "Dolls", keywords: "dolls japanese" },
      { emoji: "🎏", name: "Carp Streamer", keywords: "carp streamer" },
      { emoji: "🎐", name: "Wind Chime", keywords: "wind chime" },
      { emoji: "🎑", name: "Moon Viewing", keywords: "moon ceremony" },
      { emoji: "🎀", name: "Ribbon", keywords: "ribbon bow" },
      { emoji: "🎁", name: "Gift", keywords: "gift present" },
      { emoji: "🎗️", name: "Ribbon", keywords: "ribbon awareness" },
      { emoji: "🎟️", name: "Ticket", keywords: "ticket admission" },
      { emoji: "🎫", name: "Ticket", keywords: "ticket" },
      { emoji: "🎖️", name: "Medal", keywords: "medal military" },
      { emoji: "🏆", name: "Trophy", keywords: "trophy winner" },
      { emoji: "🏅", name: "Medal", keywords: "medal sports" },
      { emoji: "🥇", name: "Gold Medal", keywords: "gold first medal" },
      { emoji: "🥈", name: "Silver Medal", keywords: "silver second medal" },
      { emoji: "🥉", name: "Bronze Medal", keywords: "bronze third medal" },
      { emoji: "⚽", name: "Soccer Ball", keywords: "soccer football" },
      { emoji: "⚾", name: "Baseball", keywords: "baseball" },
      { emoji: "🥎", name: "Softball", keywords: "softball" },
      { emoji: "🏀", name: "Basketball", keywords: "basketball" },
      { emoji: "🏐", name: "Volleyball", keywords: "volleyball" },
      { emoji: "🏈", name: "Football", keywords: "football" },
      { emoji: "🏉", name: "Rugby", keywords: "rugby" },
      { emoji: "🎾", name: "Tennis", keywords: "tennis" },
      { emoji: "🥏", name: "Frisbee", keywords: "frisbee" },
      { emoji: "🎳", name: "Bowling", keywords: "bowling" },
    ],
  },
  {
    id: "flags",
    label: "Flags",
    icon: "🏁",
    emojis: [
      { emoji: "🏁", name: "Checkered Flag", keywords: "flag checkered race" },
      { emoji: "🚩", name: "Triangular Flag", keywords: "flag" },
      { emoji: "🎌", name: "Crossed Flags", keywords: "flag crossed" },
      { emoji: "🏴", name: "Black Flag", keywords: "flag black" },
      { emoji: "🏳️", name: "White Flag", keywords: "flag white surrender" },
      { emoji: "🏳️‍🌈", name: "Rainbow Flag", keywords: "pride rainbow lgbtq" },
      { emoji: "🏳️‍⚧️", name: "Trans Flag", keywords: "trans transgender" },
      { emoji: "🏴‍☠️", name: "Pirate Flag", keywords: "pirate flag skull" },
      { emoji: "🇺🇸", name: "United States", keywords: "usa america flag" },
      { emoji: "🇬🇧", name: "United Kingdom", keywords: "uk britain flag" },
      { emoji: "🇫🇷", name: "France", keywords: "france flag" },
      { emoji: "🇩🇪", name: "Germany", keywords: "germany flag" },
      { emoji: "🇮🇹", name: "Italy", keywords: "italy flag" },
      { emoji: "🇪🇸", name: "Spain", keywords: "spain flag" },
      { emoji: "🇵🇹", name: "Portugal", keywords: "portugal flag" },
      { emoji: "🇳🇱", name: "Netherlands", keywords: "netherlands flag" },
      { emoji: "🇧🇪", name: "Belgium", keywords: "belgium flag" },
      { emoji: "🇨🇭", name: "Switzerland", keywords: "switzerland flag" },
      { emoji: "🇦🇹", name: "Austria", keywords: "austria flag" },
      { emoji: "🇸🇪", name: "Sweden", keywords: "sweden flag" },
      { emoji: "🇳🇴", name: "Norway", keywords: "norway flag" },
      { emoji: "🇩🇰", name: "Denmark", keywords: "denmark flag" },
      { emoji: "🇫🇮", name: "Finland", keywords: "finland flag" },
      { emoji: "🇵🇱", name: "Poland", keywords: "poland flag" },
      { emoji: "🇬🇷", name: "Greece", keywords: "greece flag" },
      { emoji: "🇹🇷", name: "Turkey", keywords: "turkey flag" },
      { emoji: "🇷🇺", name: "Russia", keywords: "russia flag" },
      { emoji: "🇺🇦", name: "Ukraine", keywords: "ukraine flag" },
      { emoji: "🇨🇳", name: "China", keywords: "china flag" },
      { emoji: "🇯🇵", name: "Japan", keywords: "japan flag" },
      { emoji: "🇰🇷", name: "South Korea", keywords: "korea south flag" },
      { emoji: "🇮🇳", name: "India", keywords: "india flag" },
      { emoji: "🇧🇷", name: "Brazil", keywords: "brazil flag" },
      { emoji: "🇲🇽", name: "Mexico", keywords: "mexico flag" },
      { emoji: "🇦🇺", name: "Australia", keywords: "australia flag" },
      { emoji: "🇨🇦", name: "Canada", keywords: "canada flag" },
      { emoji: "🇳🇿", name: "New Zealand", keywords: "new zealand flag" },
      { emoji: "🇿🇦", name: "South Africa", keywords: "south africa flag" },
      { emoji: "🇪🇬", name: "Egypt", keywords: "egypt flag" },
      { emoji: "🇳🇬", name: "Nigeria", keywords: "nigeria flag" },
      { emoji: "🇰🇪", name: "Kenya", keywords: "kenya flag" },
      { emoji: "🇸🇦", name: "Saudi Arabia", keywords: "saudi arabia flag" },
      { emoji: "🇮🇱", name: "Israel", keywords: "israel flag" },
      { emoji: "🇦🇪", name: "UAE", keywords: "uae dubai flag" },
      { emoji: "🇸🇬", name: "Singapore", keywords: "singapore flag" },
      { emoji: "🇹🇭", name: "Thailand", keywords: "thailand flag" },
      { emoji: "🇻🇳", name: "Vietnam", keywords: "vietnam flag" },
      { emoji: "🇵🇭", name: "Philippines", keywords: "philippines flag" },
      { emoji: "🇲🇾", name: "Malaysia", keywords: "malaysia flag" },
      { emoji: "🇮🇩", name: "Indonesia", keywords: "indonesia flag" },
      { emoji: "🇦🇷", name: "Argentina", keywords: "argentina flag" },
      { emoji: "🇨🇱", name: "Chile", keywords: "chile flag" },
      { emoji: "🇨🇴", name: "Colombia", keywords: "colombia flag" },
      { emoji: "🇵🇪", name: "Peru", keywords: "peru flag" },
      { emoji: "🇨🇺", name: "Cuba", keywords: "cuba flag" },
      { emoji: "🇮🇪", name: "Ireland", keywords: "ireland flag" },
      { emoji: "🇮🇸", name: "Iceland", keywords: "iceland flag" },
      { emoji: "🇭🇷", name: "Croatia", keywords: "croatia flag" },
      { emoji: "🇷🇴", name: "Romania", keywords: "romania flag" },
      { emoji: "🇨🇿", name: "Czech Republic", keywords: "czech flag" },
      { emoji: "🇭🇺", name: "Hungary", keywords: "hungary flag" },
      { emoji: "🇮🇱", name: "Israel", keywords: "israel flag" },
    ],
  },
];

export function EmojiPicker() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("smileys");
  const [copiedEmoji, setCopiedEmoji] = useState<string | null>(null);
  const [recentEmojis, setRecentEmojis] = useState<string[]>([]);

  const filteredEmojis = useMemo(() => {
    const category = EMOJI_DATA.find((c) => c.id === activeCategory);
    if (!category) return [];
    if (!search.trim()) return category.emojis;

    const q = search.toLowerCase();
    return category.emojis.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.keywords.toLowerCase().includes(q) ||
        e.emoji.includes(q)
    );
  }, [activeCategory, search]);

  const globalSearchResults = useMemo(() => {
    if (!search.trim()) return [];
    const q = search.toLowerCase();
    const results: EmojiItem[] = [];
    for (const cat of EMOJI_DATA) {
      for (const emoji of cat.emojis) {
        if (
          emoji.name.toLowerCase().includes(q) ||
          emoji.keywords.toLowerCase().includes(q) ||
          emoji.emoji.includes(q)
        ) {
          results.push(emoji);
        }
      }
    }
    return results;
  }, [search]);

  const handleCopy = async (emoji: string) => {
    await navigator.clipboard.writeText(emoji);
    setCopiedEmoji(emoji);
    setRecentEmojis((prev) => {
      const filtered = prev.filter((e) => e !== emoji);
      return [emoji, ...filtered].slice(0, 20);
    });
    setTimeout(() => setCopiedEmoji(null), 1500);
  };

  const displayEmojis = search.trim() ? globalSearchResults : filteredEmojis;

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search emojis by name or keyword..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {recentEmojis.length > 0 && (
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Recently Used</Label>
          <div className="flex flex-wrap gap-1">
            {recentEmojis.map((emoji) => (
              <button
                key={emoji}
                onClick={() => handleCopy(emoji)}
                className="size-9 flex items-center justify-center rounded-md hover:bg-muted transition-colors text-xl"
                title="Click to copy"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}

      {search.trim() && (
        <Badge variant="secondary" className="text-xs">
          {globalSearchResults.length} emoji{globalSearchResults.length !== 1 ? "s" : ""} found
        </Badge>
      )}

      <Tabs
        value={activeCategory}
        onValueChange={(v) => {
          setActiveCategory(v);
          setSearch("");
        }}
      >
        <TabsList className="flex flex-wrap h-auto gap-1">
          {EMOJI_DATA.map((cat) => (
            <TabsTrigger
              key={cat.id}
              value={cat.id}
              className="text-xs gap-1 px-2 py-1"
            >
              <span className="text-sm">{cat.icon}</span>
              <span className="hidden sm:inline">{cat.label}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {EMOJI_DATA.map((cat) => (
          <TabsContent key={cat.id} value={cat.id}>
            <Card>
              <CardContent className="p-4">
                <div className="max-h-[360px] overflow-y-auto">
                  <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12 gap-1">
                    {displayEmojis.map((emoji, idx) => (
                      <button
                        key={`${emoji.emoji}-${idx}`}
                        onClick={() => handleCopy(emoji.emoji)}
                        className="size-10 flex items-center justify-center rounded-lg hover:bg-muted transition-all hover:scale-110 text-xl relative group"
                        title={`${emoji.name} — Click to copy`}
                      >
                        {emoji.emoji}
                        {copiedEmoji === emoji.emoji && (
                          <span className="absolute inset-0 flex items-center justify-center bg-primary/10 rounded-lg">
                            <Check className="size-4 text-primary" />
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                  {displayEmojis.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground text-sm">
                      No emojis found matching your search.
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>

      {copiedEmoji && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Check className="size-4 text-green-500" />
          Copied <span className="text-xl">{copiedEmoji}</span> to clipboard!
        </div>
      )}
    </div>
  );
}
