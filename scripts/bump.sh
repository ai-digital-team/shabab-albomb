#!/bin/sh
# شغّله قبل أي رفع: بيحدّث رقم النسخة عشان الزوار ياخدوا التعديل على طول
B=$(date +%Y%m%d%H%M%S)
sed -i "s/const BUILD = '[0-9]*';/const BUILD = '$B';/" index.html
printf '{"build":"%s"}' "$B" > version.json
echo "$B"
