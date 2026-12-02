<?php

namespace App\Services;

use App\Models\Media;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;
// use Intervention\Image\Facades\Image;

class MediaService
{
    /**
     * Store uploaded file and create media record.
     *
     * @param UploadedFile $file
     * @param string|null $title
     * @param string|null $alt
     * @param int|null $userId
     * @return Media
     */
    public function store(UploadedFile $file, ?string $title = null, ?string $alt = null, ?int $userId = null): Media
    {
        $year = date('Y');
        $month = date('m');
        $path = "uploads/{$year}/{$month}";

        // Generate unique filename
        $originalName = $file->getClientOriginalName();
        $extension = $file->getClientOriginalExtension();
        $filename = time() . '_' . uniqid() . '.' . $extension;
        $filePath = "{$path}/{$filename}";

        // Store original file
        $storedPath = $file->storeAs($path, $filename, 'public');

        // Get file info
        $mime = $file->getMimeType();
        $size = $file->getSize();
        $width = null;
        $height = null;
        $thumbPath = null;

        // Process image files - get dimensions using basic PHP
        if (strpos($mime, 'image/') === 0) {
            try {
                $imagePath = public_path("storage/{$storedPath}");
                $imageInfo = getimagesize($imagePath);
                if ($imageInfo !== false) {
                    $width = $imageInfo[0];
                    $height = $imageInfo[1];
                }
            } catch (\Exception $e) {
                // If image processing fails, continue without dimensions
                Log::warning('Image dimension detection failed: ' . $e->getMessage());
            }
        }

        // Create media record
        $media = Media::create([
            'disk' => 'public',
            'path' => $storedPath,
            'mime' => $mime,
            'size' => $size,
            'width' => $width,
            'height' => $height,
            'title' => $title ?? pathinfo($originalName, PATHINFO_FILENAME),
            'alt' => $alt ?? $title ?? pathinfo($originalName, PATHINFO_FILENAME),
            'created_by' => $userId,
        ]);

        return $media->fresh();
    }

    /**
     * Delete media file and record.
     *
     * @param Media $media
     * @return bool
     */
    public function delete(Media $media): bool
    {
        try {
            Log::info('MediaService delete called', [
                'media_id' => $media->id,
                'path' => $media->path,
                'disk' => $media->disk,
            ]);
            
            $disk = Storage::disk($media->disk);

            // Delete original file
            if ($disk->exists($media->path)) {
                $disk->delete($media->path);
                Log::info('Original file deleted', ['path' => $media->path]);
            } else {
                Log::warning('Original file does not exist', ['path' => $media->path]);
            }

            // Delete thumbnail and webp versions if they exist
            try {
                $pathInfo = pathinfo($media->path);
                
                if (isset($pathInfo['dirname']) && isset($pathInfo['filename']) && isset($pathInfo['extension'])) {
                    // Delete thumbnail if exists
                    $thumbPath = $pathInfo['dirname'] . '/' . $pathInfo['filename'] . '_thumb.' . $pathInfo['extension'];
                    if ($disk->exists($thumbPath)) {
                        $disk->delete($thumbPath);
                        Log::info('Thumbnail deleted', ['path' => $thumbPath]);
                    }

                    // Delete WebP version if exists
                    $webpPath = $pathInfo['dirname'] . '/' . $pathInfo['filename'] . '.webp';
                    if ($disk->exists($webpPath)) {
                        $disk->delete($webpPath);
                        Log::info('WebP version deleted', ['path' => $webpPath]);
                    }
                }
            } catch (\Exception $e) {
                Log::warning('Could not delete related files: ' . $e->getMessage());
            }

            // Delete record from database
            $result = $media->delete();
            
            Log::info('Database delete result', [
                'result' => $result,
                'media_id' => $media->id,
            ]);
            
            return $result !== false;
        } catch (\Exception $e) {
            Log::error('MediaService delete exception', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
            
            throw $e;
        }
    }
}

