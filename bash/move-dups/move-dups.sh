#!/bin/bash

# Script to move files with round brackets and digits at the end to dups subfolder
# Pattern matches files like: img1234(1).png, document(2).pdf, file(123).txt
# Usage: ./move_dups.sh [directory_path]

# Get the target directory from command line argument or use current directory
if [[ $# -eq 1 ]]; then
    target_dir="$1"
    # Remove trailing slash if present
    target_dir="${target_dir%/}"
    
    # Check if directory exists
    if [[ ! -d "$target_dir" ]]; then
        echo "Error: Directory '$target_dir' does not exist."
        exit 1
    fi
else
    target_dir="."
fi

# Create dups subfolder in the target directory
dups_dir="$target_dir/dups"
mkdir -p "$dups_dir"

# Counter for moved files
count=0

echo "Searching for duplicate files in: $target_dir"
echo "Moving to: $dups_dir"
echo ""

# Change to target directory and find files matching the pattern
cd "$target_dir" || exit 1

for file in *\([0-9]*\).*; do
    # Check if the glob actually matched any files
    if [[ -e "$file" ]]; then
        echo "Moving: $file -> dups/$file"
        mv "$file" "dups/"
        ((count++))
    fi
done

# Report results
if [[ $count -eq 0 ]]; then
    echo "No files matching the pattern were found in $target_dir."
else
    echo ""
    echo "Moved $count file(s) to the dups subfolder."
fi