import sounddevice as sd
from scipy.io.wavfile import write
from google.cloud import storage
import requests
import json
import os

# Audio settings
samplerate = 44100  # Sample rate
duration = 5  # Duration of recording in seconds
filename = 'output.wav'  # Output filename
channels = 1  # Number of audio channels
bucket_name = 'audioholdingbucket'  # Replace with your GCS bucket name
gcs_uri = f'gs://{bucket_name}/{filename}'

# Step 1: Record audio
print("Recording...")
recording = sd.rec(int(samplerate * duration), samplerate=samplerate, channels=channels, dtype='int16')
sd.wait()  # Wait until recording is finished
print("Recording complete. Saving file...")
write(filename, samplerate, recording)
print(f"File saved as {filename}")

# Step 2: Upload to Google Cloud Storage
def upload_to_gcs(bucket_name, source_file_name, destination_blob_name):
    """Uploads a file to the bucket."""
    storage_client = storage.Client()
    bucket = storage_client.bucket(bucket_name)
    blob = bucket.blob(destination_blob_name)
    blob.upload_from_filename(source_file_name)
    print(f"File {source_file_name} uploaded to {destination_blob_name}.")

upload_to_gcs(bucket_name, filename, filename)

# Step 3: Create JSON request
json_request = {
    "config": {
        "encoding": "LINEAR16",
        "sampleRateHertz": samplerate,
        "languageCode": "en-US"
    },
    "audio": {
        "uri": gcs_uri
    }
}
json_filename = 'sync-request.json'
with open(json_filename, 'w') as json_file:
    json.dump(json_request, json_file)
print(f"JSON request saved as {json_filename}")

# Step 4: Send transcription request
def transcribe_audio(json_request_file):
    """Sends a transcription request to the Speech-to-Text API."""
    with open(json_request_file, 'r') as file:
        data = file.read()
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {os.popen('gcloud auth print-access-token').read().strip()}"
    }
    response = requests.post(
        "https://speech.googleapis.com/v1/speech:recognize",
        headers=headers,
        data=data
    )
    return response.json()

response = transcribe_audio(json_filename)

print(json.dumps(response, indent=2))

# Step 5: Handle the response
if "results" in response:
    for result in response["results"]:
        for alternative in result["alternatives"]:
            print(f"Transcript: {alternative['transcript']}")
else:
    print("No transcription results found.")