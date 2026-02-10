#!/bin/bash
# Save as: ~/stitch_videos.sh

if [ $# -eq 0 ]; then
    echo "Usage: ./stitch_videos.sh \"/path/to/mov folder\""
    exit 1
fi

FOLDER="$1"
OUTPUT_NAME="${2:-stitched_output}"

echo "Processing MOV files in: $FOLDER"

# Create concat list file
CONCAT_FILE="/tmp/concat_list_$$.txt"

# Clear the concat file
> "$CONCAT_FILE"

# Get list of MOV files and add to concat list
find "$FOLDER" -name "*.mov" -type f | sort | while IFS= read -r file; do
    # Escape single quotes and add to concat file
    escaped_file="${file//\'/\'\"\'\"\'}"
    echo "file '$escaped_file'" >> "$CONCAT_FILE"
done

# Check if any files were found
if [ ! -s "$CONCAT_FILE" ]; then
    echo "No MOV files found in $FOLDER"
    rm -f "$CONCAT_FILE"
    exit 1
fi

echo "Found $(wc -l < "$CONCAT_FILE") MOV files"
echo "Concat file contents:"
cat "$CONCAT_FILE"

# Simple concatenation with aspect ratio preservation
ffmpeg -f concat -safe 0 -i "$CONCAT_FILE" \
    -c:v libx264 -crf 28 -vf scale=960:-2 \
    -c:a aac -b:a 128k \
    "$FOLDER/$OUTPUT_NAME.mp4" \
    -y

# Clean up
rm -f "$CONCAT_FILE"

echo "Output saved as: $FOLDER/$OUTPUT_NAME.mp4"

# Usage
# chmod +x ~/stitch_videos.sh
# ./stitch_videos.sh "/path/to/your/mov/folder"
# ./stitch_videos.sh "/path/to/your/mov/folder" custom_name
