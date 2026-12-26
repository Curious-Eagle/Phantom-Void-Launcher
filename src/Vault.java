package com.nexus.terminal;
import java.security.*;
import java.util.Arrays;
import javax.crypto.*;
import javax.crypto.spec.*;

final class Vault {
    private static final byte[] MAGIC={80,86,49,56,1};
    private static SecretKey key(char[] password,byte[] salt)throws GeneralSecurityException{
        PBEKeySpec spec=new PBEKeySpec(password,salt,600000,256);
        try{
            return new SecretKeySpec(SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded(),"AES");
        }finally{spec.clearPassword();}
    }
    static byte[] seal(byte[] plain,char[] password)throws GeneralSecurityException{
        byte[] salt=new byte[16];new SecureRandom().nextBytes(salt);
        Cipher c=Cipher.getInstance("AES/GCM/NoPadding");
        c.init(Cipher.ENCRYPT_MODE,key(password,salt));
        byte[] iv=c.getIV();
        if(iv.length!=12)throw new GeneralSecurityException();
        c.updateAAD(MAGIC);
        byte[] result=new byte[33+c.getOutputSize(plain.length)];
        System.arraycopy(MAGIC,0,result,0,5);
        System.arraycopy(salt,0,result,5,16);
        System.arraycopy(iv,0,result,21,12);
        c.doFinal(plain,0,plain.length,result,33);return result;
    }
    static byte[] unseal(byte[] file,char[] password)throws GeneralSecurityException{
        if(file.length<49||!Arrays.equals(MAGIC,Arrays.copyOf(file,5)))throw new GeneralSecurityException();
        Cipher c=Cipher.getInstance("AES/GCM/NoPadding");
        c.init(Cipher.DECRYPT_MODE,key(password,Arrays.copyOfRange(file,5,21)),new GCMParameterSpec(128,file,21,12));
        c.updateAAD(MAGIC);return c.doFinal(file,33,file.length-33);
    }
}
