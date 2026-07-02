#!/usr/bin/env bash
# Download all card images from card-images subdirectories, then zip them

set -euo pipefail

BASE_URLS=(
    "https://circuitboardgames.com/card-images/attacks/"
    "https://circuitboardgames.com/card-images/extras/"
    "https://circuitboardgames.com/card-images/skills/"
    "https://circuitboardgames.com/card-images/sub-systems/"
    "https://circuitboardgames.com/card-images/terrain/"
    "https://circuitboardgames.com/card-images/weapons/"
)

OUTPUT_DIR="card-photos"
ZIP_NAME="card-photos-$(date +%Y%m%d).zip"

# Clear and recreate output directory to avoid stale images
rm -rf "$OUTPUT_DIR"
mkdir -p "$OUTPUT_DIR"

TOTAL_DOWNLOADED=0
TOTAL_FAILED=0

for BASE_URL in "${BASE_URLS[@]}"; do
    # Derive subdirectory name from URL (e.g. "attacks" from ".../attacks/")
    SUBDIR=$(echo "$BASE_URL" | sed 's|.*/card-images/||;s|/||')
    LOCAL_DIR="${OUTPUT_DIR}/${SUBDIR}"
    mkdir -p "$LOCAL_DIR"

    echo ""
    echo "Fetching directory listing from: $BASE_URL"

    # Fetch the directory listing page
    LISTING=$(curl -sf "$BASE_URL") || {
        echo "  Error fetching directory listing for $BASE_URL"
        continue
    }

    # Extract image filenames from href attributes
    LINKS=$(echo "$LISTING" | grep -oE 'href="[^"]+\.(png|jpg|jpeg|gif|webp)"' \
        | sed 's/href="//;s/"//' \
        | grep -v '^http' \
        | sed 's|.*/||')  # strip any path prefix, keep filename only

    if [ -z "$LINKS" ]; then
        echo "  No image files found at $BASE_URL"
        continue
    fi

    COUNT=$(echo "$LINKS" | wc -l | tr -d ' ')
    echo "Found $COUNT image files"

    i=0
    while IFS= read -r FILENAME; do
        [ -z "$FILENAME" ] && continue
        i=$((i + 1))
        FILE_URL="${BASE_URL}${FILENAME}"
        OUTPUT_PATH="${LOCAL_DIR}/${FILENAME}"

        echo "  [$i/$COUNT] Downloading: $FILENAME"
        if curl -sf -o "$OUTPUT_PATH" "$FILE_URL"; then
            TOTAL_DOWNLOADED=$((TOTAL_DOWNLOADED + 1))
        else
            echo "    Failed to download: $FILENAME"
            TOTAL_FAILED=$((TOTAL_FAILED + 1))
            rm -f "$OUTPUT_PATH"  # remove partial file
        fi
    done <<< "$LINKS"

    # Rename files that contain "Front" in the stem (e.g. X1Front.png → X1.png)
    while IFS= read -r -d '' FRONT_FILE; do
        BASE=$(basename "$FRONT_FILE")
        EXT="${BASE##*.}"
        STEM="${BASE%.*}"
        NEW_STEM="${STEM//Front/}"
        NEW_PATH="${LOCAL_DIR}/${NEW_STEM}.${EXT}"
        if [ "$FRONT_FILE" != "$NEW_PATH" ]; then
            mv "$FRONT_FILE" "$NEW_PATH"
            echo "  Renamed: $BASE → ${NEW_STEM}.${EXT}"
        fi
    done < <(find "$LOCAL_DIR" -maxdepth 1 -name "*Front*" -print0)
done

echo ""
echo "--- Download Summary ---"
echo "Downloaded : $TOTAL_DOWNLOADED"
echo "Failed     : $TOTAL_FAILED"

# Create zip archive
FILE_COUNT=$(find "$OUTPUT_DIR" -type f | wc -l | tr -d ' ')
if [ "$FILE_COUNT" -gt 0 ]; then
    echo ""
    echo "Creating zip archive: $ZIP_NAME"
    rm -f "$ZIP_NAME"
    zip -rq "$ZIP_NAME" "$OUTPUT_DIR"
    ZIP_SIZE=$(du -sh "$ZIP_NAME" | cut -f1)
    echo "Archive created: $ZIP_NAME ($ZIP_SIZE)"
else
    echo ""
    echo "No files in $OUTPUT_DIR — skipping zip creation."
fi

echo ""
echo "Done!"
