$ErrorActionPreference='Stop'
$PSNativeCommandUseErrorActionPreference=$true
Set-Location -LiteralPath $PSScriptRoot
$jdk=(Get-ChildItem work/compiler -Directory | Select-Object -First 1).FullName
$env:PATH="$jdk\bin;$env:PATH"
New-Item -ItemType Directory -Force work/classes18,work/dex,work/gen,private | Out-Null
work/aapt2.exe compile --dir res -o work/res.zip
work/aapt2.exe link --java work/gen -I work/android.jar --manifest AndroidManifest.xml -A assets -o work/base.apk work/res.zip
javac.exe -encoding UTF-8 --release 8 -classpath work/android.jar -d work/classes18 src/MainActivity.java src/WidgetBoard.java src/Tools.java src/FocusAlarm.java src/Vault.java work/gen/com/nexus/terminal/R.java
jar.exe cf work/code.jar -C work/classes18 .
java.exe -cp work/d8.jar com.android.tools.r8.D8 --lib work/android.jar --min-api 26 --output work/dex work/code.jar
jar.exe uf work/base.apk -C work/dex classes.dex
work/zipalign.exe -f 4 work/base.apk work/aligned.apk
if(!(Test-Path private/signing.p12)){
 $rng=[System.Security.Cryptography.RandomNumberGenerator]::Create()
 $bytes=New-Object byte[] 32
 $rng.GetBytes($bytes)
 [Convert]::ToBase64String($bytes) | Set-Content -Encoding ascii private/pass.txt
 keytool.exe -genkeypair -keystore private/signing.p12 -storetype PKCS12 -storepass:file private/pass.txt -alias nexus -keyalg RSA -keysize 3072 -validity 12000 -dname "CN=Phantom Void"
}
java.exe -jar work/apksigner.jar sign --ks private/signing.p12 --ks-pass file:private/pass.txt --out Phantom-Void.apk work/aligned.apk
java.exe -jar work/apksigner.jar verify --verbose --print-certs Phantom-Void.apk
work/zipalign.exe -c 4 Phantom-Void.apk
work/aapt2.exe dump badging Phantom-Void.apk
Get-FileHash Phantom-Void.apk

