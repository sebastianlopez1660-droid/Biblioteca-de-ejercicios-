# sheet.sh dir start n out
i=0; L=$(cat ${5:-/tmp/S} | tr ' ' '\n' | tail -n +$(($2+1)) | head -$3); A=(); for c in $L; do for f in $(ls $1/${c}_t*.jpg | sort -V); do A+=(-label "$c" "$f"); done; done
montage "${A[@]}" -crop 760x560+280+60 +repage -tile 6x -geometry 325x239+1+1 -pointsize 12 $4
