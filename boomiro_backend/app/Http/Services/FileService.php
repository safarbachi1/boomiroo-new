<?php

namespace App\Http\Services;

use Illuminate\Support\Facades\Storage;

class FileService
{

    public static function moveToPublic($file,$fileName,$directory = "",$sub_directory = "")
    {
        if($file){
            $directory = ($directory != "") ? $directory.DIRECTORY_SEPARATOR : "";
            $sub_directory = ($sub_directory != "") ? $sub_directory.DIRECTORY_SEPARATOR : "";

            $name = $fileName.'.'.$file->getClientOriginalExtension();
            $path = 'storage/uploads'.DIRECTORY_SEPARATOR.$directory.date('Y-m-d').DIRECTORY_SEPARATOR.$sub_directory;
            $fullPath = $path.$name;
            if(is_dir($path)){
                try {
                    $file->move($path,$name);
                } catch (\Throwable $th) {
                    if(file_exists(public_path($fullPath))){
                        return $fullPath;
                    }
                }
            }
            else{
                Storage::makeDirectory(public_path($path));
                $file->move($path,$name);
            }
            return $fullPath;
        }
        return false;
    }
    public static function uploadLogo($file,$name)
    {
        if($file){
            $directory = "settings";
            $name = $name.'.'.$file->getClientOriginalExtension();
            $path = 'uploads'.DIRECTORY_SEPARATOR.$directory;
            $fullPath = $path.DIRECTORY_SEPARATOR.$name;

            if(is_dir($path)){
                $file->move($path,$name);
            }
            else{
                Storage::makeDirectory(public_path($path));
                $file->move($path,$name);
            }
            return $fullPath;
        }
        return false;
    }
    public static function removeFile($file_path)
    {
        if(file_exists(public_path($file_path))){
            unlink(public_path($file_path));
            $dir = dirname(public_path($file_path));
            $fileCount = count(glob($dir."\\*.*"));
            if($fileCount == 0){
                rmdir($dir);
            }
            return true;
        }
        return false;
    }
}
