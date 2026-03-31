async function checkPollinations() {
    const res = await fetch("https://pollinations.ai/p/A%20man?width=512&height=512&seed=123&nologo=true");
    const type = res.headers.get("content-type");
    console.log("Content-Type:", type);
    const text = await res.text();
    console.log("First 100 chars:", text.substring(0, 100));
}
checkPollinations();
