const API_KEY = "AIzaSyBGU3Ta8l6Vy5jVXL4_S3wV-aTu6vibDG4";

    async function testGenerateImages() {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateImages?key=${API_KEY}`;
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            instances: [ { prompt: "A glowing red apple" } ],
            parameters: { sampleCount: 1 }
          })
        });
        const text = await res.text();
        console.log("generateImages:", res.status, res.statusText, text.substring(0, 500));
      } catch (e) {
        console.log("generateImages error:", e);
      }
    }

    testGenerateImages();
