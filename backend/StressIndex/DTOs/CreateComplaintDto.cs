namespace StressIndex.DTOs
{
    public class CreateComplaintDto
    {
        public string ComplaintType { get; set; }
        public string Area { get; set; }
        public int Severity { get; set; }
        public List<IFormFile>? Files { get; set; }
    }
}
