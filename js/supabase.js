(function() {
  const URL = 'https://olryhurbaxnkszwbnhwu.supabase.co';
  const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9scnlodXJiYXhua3N6d2JuaHd1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY1OTk3OTIsImV4cCI6MjA5MjE3NTc5Mn0.0NNXTtimZCJgsC82LtRC3_IBLw21mMQrKBmevIAfXqo';

  if (!window.supabaseClient) {
    window.supabaseClient = window.supabase.createClient(URL, KEY);
    console.log('Supabase Client inicializado com sucesso.');
  }
})();
