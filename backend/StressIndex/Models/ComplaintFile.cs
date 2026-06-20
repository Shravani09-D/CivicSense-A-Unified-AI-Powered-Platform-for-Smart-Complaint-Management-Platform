namespace StressIndex.Models
{
    public class ComplaintFile
    {
        public int Id { get; set; }

        public int ComplaintId { get; set; }
        public string FileName { get; set; }
        public string FilePath { get; set; }
        public string FileType { get; set; }

        public Complaint Complaint { get; set; }
    }
}