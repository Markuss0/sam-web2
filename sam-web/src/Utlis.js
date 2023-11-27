export function formatDate(inputString) {

    const parts = inputString.split(' '); // Separate date and time
    const datePart = parts[0]; // Get the date part
    
    // Create a Date object from the date part
    const date = new Date(datePart);
    
    // Extract day, month, and year
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    
    // Format the date as DD.MM.YYYY
    const formattedDate = `${day}.${month}.${year}`;
    return formattedDate
      
}


