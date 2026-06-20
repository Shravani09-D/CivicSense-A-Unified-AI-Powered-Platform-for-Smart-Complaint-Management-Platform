using Microsoft.EntityFrameworkCore;
using StressIndex.Models;
using System.Net;

namespace StressIndex.Data
{
    public class ApplicationDBContext: DbContext
    {
        public ApplicationDBContext(DbContextOptions<ApplicationDBContext> options)
            : base(options)
        {
        }
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<User>().ToTable("tblUser");
            modelBuilder.Entity<Complaint>().ToTable("tblComplaint");
            modelBuilder.Entity<StressResult>().ToTable("tblStressResult");
            modelBuilder.Entity<Area>().ToTable("tblArea");
            modelBuilder.Entity<ComplaintFile>().ToTable("tblComplaintFile");


        }
        public DbSet<User> Users { get; set; }
        public DbSet<Complaint> Complaints { get; set; }
        public DbSet<StressResult> StressResults { get; set; }
        public DbSet<Area> Areas { get; set; }

        public DbSet<ComplaintFile> ComplaintFiles { get; set; }
    }
}
